(() => {
  'use strict';
  const el=id=>document.getElementById(id);
  const make=(tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;};
  const anchor=(text,url)=>{const a=make('a',text);a.href=url;a.target='_blank';a.rel='noreferrer';return a;};
  const button=(text,fn,cls='outline')=>{const b=make('button',text,cls);b.type='button';b.addEventListener('click',fn);return b;};
  const actionBar=(...items)=>{const n=make('div','','earth-actions');n.append(...items);return n;};
  const put=(id,text)=>{el(id).textContent=text;};
  const on=(id,fn)=>el(id).addEventListener('click',fn);
  const cleanDoi=doi=>'https://doi.org/'+doi.split('/').map(encodeURIComponent).join('/');
  const scholar=q=>'https://scholar.google.com/scholar?q='+encodeURIComponent(q);
  const searchPeople=q=>'https://www.linkedin.com/search/results/people/?keywords='+encodeURIComponent(q);
  const scholarPeople=q=>'https://scholar.google.com/citations?view_op=search_authors&mauthors='+encodeURIComponent(q);
  const label=k=>earthLabels[k]||k;
  const E=()=>state.earth;
  let tab='funds',federal=[],fundQ='',paperQ='',run=0,currentPapers=[],tested='';
  async function api(path,body){
    const response=await fetch(path,body===undefined?{cache:'no-store'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    let data;try{data=await response.json();}catch{throw Error('The source could not be reached. Use the source links or try again.');}
    if(!response.ok||data.error)throw Error(data.error||'Request failed.');return data;
  }
  function show(which){
    tab=which;document.querySelectorAll('[data-earth]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.earth===tab)));
    document.querySelectorAll('[data-earth-pane]').forEach(p=>p.hidden=p.dataset.earthPane!==tab);
    if(tab==='papers'&&paperQ!==E().query.trim())searchPapers();
    if(tab==='members')refreshMembers();
  }
  document.querySelectorAll('[data-earth]').forEach(b=>b.onclick=()=>show(b.dataset.earth));
  function saveFunding(r,b){
    const prior=state.opportunities.find(o=>o.source===r.url);
    if(!prior){
      state.opportunities.push({id:crypto.randomUUID(),title:r.title,source:r.url,sector:r.sector,due:r.due,owner:'',action:r.detail,verification:'Unverified',pursuit:'Undecided'});
      invalidateStage('find');renderOpportunities();resetCoach();
    }
    b.textContent='Saved to proposal shortlist';b.disabled=true;
  }
  function fundCard(r){
    const n=make('article','','earth-card');
    const save=button('Save to proposal shortlist',e=>saveFunding(r,e.currentTarget));
    if(state.opportunities.some(o=>o.source===r.url)){save.textContent='Saved to proposal shortlist';save.disabled=true;}
    n.append(make('p',label(r.sector)+' · '+r.kind,'earth-meta'),make('h4',r.title),make('p',r.sponsor+' · '+r.status),make('p','Timing: '+r.due),make('p',r.detail));
    if(r.matched?.length)n.append(make('p','Matched terms: '+r.matched.join(', '),'earth-meta'));
    n.append(actionBar(anchor('Read sponsor notice',r.url),save));return n;
  }
  function sources(){
    const n=el('earthSources');n.replaceChildren();
    const sector=E().sector,q=E().query.trim();
    n.append(make('h4','Program index · reviewed December 1, 2026'));
    earthPrograms.filter(r=>sector==='all'||sector===r.sector).forEach(r=>n.append(actionBar(make('span',label(r.sector)+' · '+r.kind),anchor(r.title,r.url))));
    n.append(make('h4','More sponsor sources'));
    earthDirectories.filter(([s])=>sector==='all'||s===sector).forEach(([s,name,url,reason])=>{
      const domain=new URL(url).hostname,search='https://www.google.com/search?q='+encodeURIComponent('site:'+domain+' '+q+' research funding');
      n.append(actionBar(make('span',label(s)+' · '+reason),anchor(name,url),anchor('Search this sponsor by keyword',search)));
    });
  }
  function funding(){
    const e=E(),matches=earthMatches(e.query,e.sector),box=el('earthCurated');
    box.replaceChildren(...matches.map(fundCard));
    if(!matches.length)box.append(make('p','No reviewed program matched these terms. Try a broader term or search a sponsor below.'));
    sources();renderDigest();
  }
  async function weekly(){
    const remote='https://raw.githubusercontent.com/samiahmou/research-pathways-studio/main/docs/opportunities.json';
    let snapshot,fallback=false;
    for(const url of [remote,'/weekly-baseline.json']){
      try{const res=await fetch(url,{cache:'no-cache',signal:AbortSignal.timeout(7000)});if(!res.ok)continue;
        const body=await res.json();if(body.version!==1||!Array.isArray(body.records)||!Array.isArray(body.sponsors)||!Number.isFinite(Date.parse(body.checked)))continue;
        snapshot=body;fallback=url!==remote;break;
      }catch{}
    }
    if(!snapshot){put('weeklyStatus','Weekly data is unavailable. Use the live search or open GitHub.');return;}
    const s=snapshot,old=Date.now()-Date.parse(s.checked)>8*86400000;
    put('weeklyStatus',(fallback?'Bundled copy · ':'')+(old?'Refresh overdue · ':'')+'Retrieved '+s.checked.slice(0,10)+' UTC. '+s.queries.length+' searches returned '+s.records.length+' distinct federal notices.');
    const box=el('weeklyRows');box.replaceChildren();const allowed=u=>{try{return new URL(u).protocol==='https:';}catch{return false;}};
    for(const r of s.sponsors){if(allowed(r.url))box.append(actionBar(anchor(r.title,r.url),make('span',r.sponsor+' · '+r.check+' · '+r.due)));}
    const heads={posted:'Posted with a usable schedule',forecast:'Forecast notices',verify:'Timing needs sponsor confirmation',closed:'Listed date has passed'};
    for(const key of Object.keys(heads)){
      const records=s.records.filter(r=>r.bucket===key&&allowed(r.url));
      const group=make('details','','earth-detail');group.append(make('summary',heads[key]+' ('+records.length+')'));
      for(const r of records)group.append(actionBar(anchor(r.title,r.url),make('span',r.sponsor+' · '+r.due+' · '+r.queries.join(', '))));
      box.append(group);
    }
  }
  weekly();
  function feedAvailable(){return ['all','public'].includes(E().sector);}
  function findFederal(){
    const e=E(),q=e.query.trim(),id=++run;federal=[];fundQ='';el('earthFederal').replaceChildren();
    if(!feedAvailable()){put('earthFederalStatus','Choose Public agencies or All funding sectors to include this feed.');renderDigest();return;}
    if(q.length<2){put('earthFederalStatus','Enter two or more characters to search live notices.');renderDigest();return;}
    put('earthFederalStatus','Searching Grants.gov…');renderDigest();
    api('/api/funding?q='+encodeURIComponent(q)+'&mode='+el('earthMode').value).then(result=>{
      if(id!==run)return;federal=result.rows.filter(r=>r.bucket!=='closed').sort((a,b)=>['posted','forecast','verify'].indexOf(a.bucket)-['posted','forecast','verify'].indexOf(b.bucket));fundQ=q;
      put('earthFederalStatus',result.total+' Grants.gov matches for '+result.submitted+'. Displaying '+federal.length+' notices from the first page after date checks. Sponsor eligibility and topic fit need review. Retrieved '+new Date(result.checked).toLocaleDateString()+'.');
      el('earthFederal').replaceChildren(...federal.map(fundCard));if(!federal.length)el('earthFederal').append(make('p',el('earthMode').value==='phrase'?'No notices match this phrase. Try Broad discovery or a related term.':'No federal notices matched this search. Try another term or a sponsor directory.'));renderDigest();
    }).catch(err=>{if(id!==run)return;put('earthFederalStatus',err.message+' ');el('earthFederalStatus').append(anchor('Open Grants.gov', 'https://www.grants.gov/search-grants?keywords='+encodeURIComponent(q)));renderDigest();});
  }
  function digestRows(){
    const reviewed=earthMatches(E().query,E().sector),live=feedAvailable()&&fundQ===E().query.trim()?federal.filter(r=>r.bucket==='posted'):[];
    return [...reviewed.slice(0,4),...live.slice(0,8-Math.min(4,reviewed.length)),...reviewed.slice(4)].slice(0,8);
  }
  function renderDigest(){
    const q=E().query.trim(),rows=digestRows(),subject='Earth science funding matches · '+(q||'All topics');
    const lines=[subject,'Sector: '+(E().sector==='all'?'All funding sectors':label(E().sector)),''];
    rows.forEach((r,i)=>lines.push((i+1)+'. '+r.title+' | '+r.sponsor,r.kind+' · '+r.status+' · '+r.due,r.matched?'Keyword fit: '+r.matched.join(', '):'Returned by Grants.gov for this query.',r.detail,r.url,''));
    if(!rows.length)lines.push('No matching leads to include yet.');
    if(feedAvailable()&&fundQ!==q)lines.push('Live Grants.gov results have not been retrieved for this search.');
    lines.push('Sponsor program descriptions reviewed December 1, 2026. Recheck eligibility, dates and available support before committing.');
    const body=lines.join('\n');put('earthDigest',body);
    const a=el('earthMail');if(rows.length)a.href='mailto:?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);else a.removeAttribute('href');
    el('earthDigestFile').disabled=!rows.length;el('earthAlert').disabled=q.length<2;
  }
  on('earthDigestFile',()=>download('earth-funding-matches.txt',el('earthDigest').textContent,'text/plain'));
  on('earthAlert',async()=>{
    try{const res=await fetch('alert-template.js');if(!res.ok)throw Error();
      const config={endpoint:location.origin,mode:el('earthMode').value,query:E().query.trim(),federal:feedAvailable(),catalog:earthMatches(E().query,E().sector).map(r=>({title:r.title,url:r.url,status:r.status,due:r.due,detail:r.detail})),sector:E().sector};
      const script='const PROFILE = '+JSON.stringify(config,null,2)+';\n'+await res.text();download('EarthScienceFundingAlert.gs',script,'text/plain');put('earthEmailStatus','Downloaded. Installation and cancellation steps are above.');}
    catch{put('earthEmailStatus','The alert file could not be downloaded. Try again.');}
  });
  function applySearch(event){
    event?.preventDefault();E().query=el('earthQuery').value.trim();E().sector=el('earthSector').value;
    funding();findFederal();scholarLinks();
    if(tab==='papers')searchPapers();
    if(tab==='members')drawMembers();
  }
  el('earthMode').addEventListener('change',findFederal);
  el('earthSearch').addEventListener('submit',applySearch);el('earthSector').addEventListener('change',applySearch);
  let paperRun=0;
  function scholarLinks(){
    const q=E().query.trim();el('earthScholar').replaceChildren(anchor('Search Google Scholar',scholar(q)),anchor('Find Scholar profiles',scholarPeople(q)),anchor('Find people on LinkedIn',searchPeople(q)));
    el('earthCounter').href=scholar(q+' validation limitations null result alternative mechanism');
  }
  async function searchPapers(){
    const id=++paperRun,q=E().query.trim();paperQ=q;currentPapers=[];publishedMatches();el('earthOutreach').hidden=true;el('earthPaperList').replaceChildren();el('earthThemes').replaceChildren();
    if(q.length<2){put('earthPaperStatus','Enter a research topic to search Crossref.');return;}
    put('earthPaperStatus','Searching Crossref journal records…');
    try{const rs=await api('/api/journals?q='+encodeURIComponent(q));if(id!==paperRun)return;
      currentPapers=rs.rows;put('earthPaperStatus',rs.total+' records found. Showing '+rs.rows.length+'. Obvious announcements are omitted. Check the article type, review status and full text at the publisher before interpreting findings.');
      renderPaperResults();}
    catch(err){if(id!==paperRun)return;put('earthPaperStatus',err.message+' Search Google Scholar above or open the worked reading set.');}
  }
  function addPaper(p){
    if(E().papers.some(r=>r.doi.toLowerCase()===p.doi.toLowerCase()))return;
    if(E().papers.length>=100)throw Error('This workspace supports up to 100 distinct papers.');
    E().papers.push({doi:p.doi,title:p.title,setting:p.setting||'',theme:p.theme||'',finding:p.finding||'',limit:p.limit||'',basis:p.basis||'Author and journal metadata from Crossref',checked:false,direction:'Open'});
  }
  function paperCard(p){
    const card=make('article','','earth-card'),save=button('Add paper to evidence ledger',()=>{
      try{addPaper(p);renderLedger();renderPaperResults();}catch(err){put('earthPaperStatus',err.message);}
    });
    if(E().papers.some(r=>r.doi.toLowerCase()===p.doi.toLowerCase())){save.textContent='Added to evidence ledger';save.disabled=true;}
    card.append(make('p',(p.year||'Year unavailable')+' · '+p.journal+(p.shortTitle?' · Studio reading note':''),'earth-meta'),make('h4',p.title));
    if(p.finding)card.append(make('p',p.finding));else if(p.abstract)card.append(make('p',p.abstract.slice(0,420)+(p.abstract.length>420?'…':'')));
    card.append(actionBar(anchor('Open original article',cleanDoi(p.doi)),save));
    const people=make('details','','earth-detail');people.append(make('summary','Explore authors ('+p.authors.length+')'));
    for(const a of p.authors){
      const add=button('Add as potential collaborator',()=>{
        const proof='Authorship on '+cleanDoi(p.doi);
        if(!state.candidates.some(c=>c.role===a.name&&c.evidence===proof)){state.candidates.push({role:a.name,skills:'',evidence:proof,capacity:'Interest, contribution and availability to confirm.'});invalidateStage('team');renderTeam();resetCoach();}
        add.textContent='Added to team worksheet';add.disabled=true;
      });
      const links=[anchor('Scholar profile search',scholarPeople(a.name)),anchor('LinkedIn profile search',searchPeople(a.name+(a.aff?' '+a.aff.split(' (')[0]:'')))];
      if(a.orcid)links.unshift(anchor('ORCID',a.orcid));
      people.append(make('h4',a.name),make('p',a.aff||'Affiliation unavailable in this record.','earth-meta'),actionBar(...links,add));
    }
    if(p.authors.length)card.append(people);return card;
  }
  let outreach=null;
  function publishedMatches(){
    const need=earthTokens(E().skill||E().query),authors=new Map(),box=el('earthScientistMatches');
    const sample=currentPapers.length?currentPapers:earthStudies.filter(p=>earthTokens(E().query).some(t=>(p.title+' '+p.finding+' '+p.setting).toLowerCase().includes(t)));
    for(const p of sample){
      const body=[p.title,p.abstract,p.finding,p.setting,p.theme].filter(Boolean).join(' ').toLowerCase(),hits=need.filter(t=>body.includes(t));
      if(!hits.length)continue;
      for(const a of p.authors){
        const key=(a.orcid||a.name+'|'+(a.aff||'')).toLowerCase(),record=authors.get(key)||{a,papers:[],hits:new Set()};
        if(!record.papers.some(w=>w.doi===p.doi))record.papers.push(p);
        hits.forEach(t=>record.hits.add(t));authors.set(key,record);
      }
    }
    const ranked=[...authors.values()].sort((a,b)=>b.hits.size-a.hits.size||b.papers.length-a.papers.length||a.a.name.localeCompare(b.a.name)).slice(0,8);
    box.replaceChildren(make('p',(currentPapers.length?'From the current journal search. ':'From the worked reading set. ')+'Profiles are ordered by matched terms and distinct papers. Verify each author’s contribution and identity.'));
    for(const hit of ranked){
      const d=make('details','','earth-detail');d.append(make('summary',hit.a.name+' · '+[...hit.hits].join(', ')+' · '+hit.papers.length+' paper'+(hit.papers.length===1?'':'s')),make('p',hit.a.aff||'Check affiliation on the original paper.'));
      for(const paper of hit.papers)d.append(actionBar(anchor(paper.title,cleanDoi(paper.doi))));
      d.append(actionBar(anchor('Check Scholar profile',scholarPeople(hit.a.name)),button('Prepare collaboration inquiry',()=>prepareInquiry(hit))));box.append(d);
    }
    if(!ranked.length)box.append(make('p','No author in these records has a publication matching those terms. Try a broader method or run a new paper search.'));
  }
  function prepareInquiry(hit){
    outreach=hit;put('earthCopied','');const select=el('earthOutreachLead');select.replaceChildren(new Option('Research question only',''));
    for(const o of state.opportunities.filter(o=>o.title&&o.source))select.add(new Option(o.title,o.id));
    if(state.leadId)select.value=state.leadId;
    el('earthOutreach').hidden=false;el('earthOutreachProfile').href=searchPeople(hit.a.name);composeInquiry();el('earthOutreachText').focus();
  }
  function composeInquiry(){
    if(!outreach)return;const p=outreach.papers[0],person=outreach.a.name,lead=state.opportunities.find(o=>o.id===el('earthOutreachLead').value),topic=E().query.trim(),skill=E().skill.trim()||topic;
    el('earthOutreachText').value=['Hello '+person+',','I came across your work on '+p.title+' ('+cleanDoi(p.doi)+'). I am developing a research question about '+topic+' and looking for a perspective on '+skill+'.',lead?'I am considering '+lead.title+' ('+lead.source+'). Before building a team, I would like to understand whether this question is a good fit.':'I am exploring whether there is a useful proposal to develop in this area.','Would you be open to suggesting a method, dataset or paper I should consider? If the question overlaps with your current interests, I would welcome a brief conversation.','[Your name and affiliation]'].join('\n\n');
  }
  el('earthSkill').oninput=e=>{E().skill=e.target.value;publishedMatches();};
  el('earthOutreachLead').onchange=composeInquiry;
  on('earthCopyOutreach',async()=>{try{await navigator.clipboard.writeText(el('earthOutreachText').value);put('earthCopied','Copied. Review the text and choose the correct person in your own account.');}catch{el('earthOutreachText').select();put('earthCopied','Message selected. Use your device’s Copy command.');}});
  const indicators=[
    ['Wildfire and smoke',/wildfire|fire smoke|biomass burning/i],['Aerosols and air quality',/aerosol|particulate matter|air quality/i],['Cryosphere',/glaci(?:er|al)|snowpack|sea ice|permafrost/i],['Hydrology',/streamflow|groundwater|watershed|hydrolog|runoff/i],['Carbon cycling',/carbon|methane|greenhouse gas/i],['Ocean dynamics',/ocean|coastal|upwelling/i],['Land and ecology',/vegetation|forest|ecosystem|biodiversity/i],['Remote sensing',/remote sens|satellite|lidar/i],['Model evaluation',/validation|uncertainty|model evaluation|cross.validation/i]
  ];
  function literatureThemes(){
    const box=el('earthThemes');box.replaceChildren();if(!currentPapers.length)return;
    const detail=make('details','','earth-detail');detail.append(make('summary','Recurring topics and methods in these results'));
    const groups=indicators.map(([name,re])=>({name,rows:currentPapers.filter(p=>re.test(p.title+' '+p.abstract))})).filter(g=>g.rows.length>=2).sort((a,b)=>b.rows.length-a.rows.length);
    detail.append(make('p','Counts use titles and available abstracts from this search. Shared words can identify papers to compare. Confirm that they measure the same phenomenon before drawing a scientific conclusion.'));
    for(const g of groups.slice(0,5)){
      const unique=[...new Map(g.rows.map(p=>[p.doi.toLowerCase(),p])).values()];
      const sub=make('details','','earth-detail');sub.append(make('summary',g.name+' · '+unique.length+' DOI records'));
      for(const p of unique)sub.append(actionBar(anchor(p.title,cleanDoi(p.doi))));
      sub.append(button('Explore a possible gap',()=>{
        const action='For '+g.name.toLowerCase()+', which methods and settings are represented across the selected papers, and does the result transfer to an independent Earth system case?';
        if(!E().gap.trim())E().gap=action;for(const p of unique.slice(0,3))if(E().papers.length<100)addPaper(p);renderLedger();planFields();show('lab');put('earthLabNote','Added up to three source records. Candidate gap: '+action+' Check the full articles and search for contrary evidence before claiming novelty.');
      }));detail.append(sub);
    }
    if(!groups.length)detail.append(make('p','No repeated themes were detected by the Earth science vocabulary. You can still tag any study in the evidence ledger.'));
    box.append(detail);
  }
  on('earthManualAdd',()=>{
    const doi=el('earthManualDoi').value.trim().replace(/^https?:\/\/(?:dx\.)?doi\.org\//i,'').replace(/^doi:\s*/i,''),title=el('earthManualTitle').value.trim();
    if(!/^10\.\d{4,9}\/\S+$/i.test(doi)||!title){put('earthManualState','Enter a DOI and the article title.');return;}
    try{addPaper({doi,title,basis:'Citation supplied by researcher. Article type, peer review and results require checking.'});renderLedger();renderPaperResults();put('earthManualState','Source is in the evidence ledger.');}catch(err){put('earthManualState',err.message);}
  });
  function renderPaperResults(){publishedMatches();literatureThemes();el('earthPaperList').replaceChildren(...currentPapers.map(paperCard));el('earthSeeds').replaceChildren(...earthStudies.map(paperCard));}
  function ledgerRecord(p){
    const d=make('details','','earth-detail');d.append(make('summary',p.title+(p.checked?' · checked':'')),anchor('Read source',cleanDoi(p.doi)),make('p',p.basis,'earth-meta'));
    const grid=make('div','','earth-two');d.append(grid);
    for(const [key,name] of [['theme','Recurring mechanism or theme'],['setting','Place, period and method'],['finding','Observed result and exact source location'],['limit','Limitation or alternative']]){
      const l=make('label',name),i=make('textarea');i.maxLength=3000;i.value=p[key];i.oninput=()=>{p[key]=i.value;p.checked=false;check.checked=false;d.firstChild.textContent=p.title;patterns();};l.append(i);grid.append(l);
    }
    const l=make('label','How does this paper bear on the proposed claim?'),sel=make('select');
    ['Open','Supports','Challenges','Mixed'].forEach(v=>sel.add(new Option(v,v)));sel.value=p.direction;sel.onchange=()=>{p.direction=sel.value;patterns();};l.append(sel);d.append(l);
    const check=make('input');check.type='checkbox';check.checked=p.checked;
    const desc=make('label','', 'check');desc.append(check,document.createTextNode('I checked the journal, article type, finding and limitation against the original paper.'));
    const note=make('p','','earth-meta');check.onchange=()=>{if(check.checked&&(!p.finding.trim()||!p.limit.trim()||!p.theme.trim())){check.checked=false;note.textContent='Enter a theme, finding and limitation before marking this record checked.';}else{note.textContent='';}p.checked=check.checked;d.firstChild.textContent=p.title+(p.checked?' · checked':'');patterns();};
    d.append(desc,note,button('Remove from ledger',()=>{E().papers=E().papers.filter(r=>r!==p);renderLedger();renderPaperResults();},'plain'));return d;
  }
  function renderLedger(){const box=el('earthLedger');box.replaceChildren(...E().papers.map(ledgerRecord));if(!E().papers.length)box.append(make('p','Your evidence ledger is empty. Add a paper or try the wildfire example.'));patterns();}
  function patterns(){
    const checked=E().papers.filter(p=>p.checked),themes=new Map();
    for(const p of checked){const k=p.theme.trim().toLowerCase();if(!themes.has(k))themes.set(k,[]);themes.get(k).push(p);}
    const text=[checked.length+' of '+E().papers.length+' paper records checked.'];
    for(const papers of themes.values()){
      text.push(papers[0].theme+' · '+papers.length+' distinct DOI record'+(papers.length===1?'':'s')+'. '+papers.map(p=>p.direction+' — '+(p.setting||'setting unrecorded')+' ('+p.doi+')').join(' | '));
    }
    text.push('Look for overlapping datasets, conflicting results and missing settings before interpreting a recurring theme.');put('earthPatterns',text.join('\n'));
  }
  const planKeys=['gap','hypothesis','rival','test','change'];
  for(const key of [...planKeys,'unit','csv']){
    el('eg-'+key).oninput=e=>{E()[key]=e.target.value;if(['csv','unit'].includes(key)){tested='';el('earthTestResult').replaceChildren();}};
  }
  function planFields(){for(const key of [...planKeys,'csv','unit'])el('eg-'+key).value=E()[key];}
  on('earthSmoke',()=>{
    try{for(const p of earthStudies)addPaper(p);for(const k of planKeys)if(!E()[k].trim())E()[k]=smokePlan[k];if(!E().unit)E().unit='µg/m³';renderLedger();renderPaperResults();planFields();put('earthLabNote','Two published sources are in your ledger. Open each article, check its interpretation and record your own judgment. The example fills empty fields.');}catch(err){put('earthLabNote',err.message);}
  });
  on('earthSuggest',()=>{
    const checked=E().papers.filter(p=>p.checked);
    if(!checked.length){put('earthLabNote','Check a paper in the ledger first.');return;}
    const p=checked[0],theme=p.theme,setting=p.setting||'the studied setting',rival=checked.find(x=>['Challenges','Mixed'].includes(x.direction));
    const prompts={gap:'Does the result associated with '+theme+' generalize beyond '+setting+'? Known limitation: '+p.limit,hypothesis:'In [held-out setting], adding [measure of '+theme+'] to [baseline] will change [outcome] by [prespecified direction and amount].',rival:rival?'Account for the competing evidence in '+rival.doi+': '+rival.finding:'Could sampling, measurement or site selection explain the reported result? '+p.doi,test:'Specify an independent dataset, comparator, outcome units and an exclusion rule before examining results.',change:'State the result that would make the PI narrow, abandon or redesign the proposal.'};
    let count=0;for(const k of planKeys)if(!E()[k].trim()){E()[k]=prompts[k];count++;}planFields();put('earthLabNote',count?count+' empty fields now contain draft questions. Replace brackets with measurable choices.':'Your plan already has entries. The suggested gap to compare is: '+prompts.gap);
  });
  on('earthDemoCsv',()=>{if(E().csv.trim()&&!window.confirm('Replace the current observations with synthetic practice data?'))return;E().csv='event,observed,baseline,candidate\nsynthetic-A,20,28,23\nsynthetic-A,30,35,32\nsynthetic-B,35,40,42';E().unit='µg/m³';planFields();tested='';put('earthTestResult','Synthetic practice data loaded.');});
  on('earthRunTest',()=>{
    const box=el('earthTestResult');box.replaceChildren();tested='';
    try{if(!E().unit.trim())throw Error('Enter the outcome units.');const t=earthTest(E().csv),fmt=n=>Number(n.toFixed(3)).toString();
      tested=t.n+' paired observations across '+t.rows.length+' event(s). Equal-event mean absolute error: baseline '+fmt(t.b)+' '+E().unit+', candidate '+fmt(t.c)+' '+E().unit+'. Candidate improves in '+t.wins+' of '+t.rows.length+' event(s).';
      if(t.rows.some(g=>g.id.startsWith('synthetic-')))tested='Synthetic practice data. '+tested;
      box.append(make('p',tested),make('p','This descriptive comparison assumes the events were held out before fitting. Independence, representativeness and uncertainty need separate assessment.'));
      const table=make('table'),head=table.createTHead().insertRow();['Event','Pairs','Baseline MAE','Candidate MAE'].forEach(s=>head.append(make('th',s)));const body=table.createTBody();for(const g of t.rows){const row=body.insertRow();[g.id,g.n,fmt(g.b),fmt(g.c)].forEach(s=>row.append(make('td',s)));}box.append(table);
    }catch(err){put('earthTestResult',err.message);}
  });
  function conceptParts(){
    const e=E(),leads=state.opportunities.filter(o=>o.title),papers=e.papers.map(p=>(p.checked?'Checked':'Awaiting researcher check')+' · '+p.title+' '+cleanDoi(p.doi)+'\n'+[p.finding,p.limit].filter(Boolean).join(' / '));
    return {gap:e.gap,question:e.hypothesis,approach:[e.test,e.rival,tested].filter(Boolean).join('\n'),evidence:papers.join('\n\n'),criteria:leads.map(o=>o.title+' · '+o.source+' · '+o.verification).join('\n'),next:e.change};
  }
  on('earthIdeaFile',()=>{const part=conceptParts();download('earth-science-research-concept.md',['# Earth system science concept',E().query,...Object.entries(part).filter(([,v])=>v).map(([k,v])=>'## '+k+'\n'+v)].join('\n\n'));});
  on('earthToBrief',()=>{
    if(!E().hypothesis.trim()){put('earthBriefStatus','Enter a hypothesis before adding this concept to your brief.');return;}
    const fields=conceptParts(),patch={};for(const [k,v] of Object.entries(fields)){const current=form.elements[k].value;if(v&&!current.includes(v))patch[k]=[current,v].filter(Boolean).join('\n\n');}
    if(Object.values(patch).some(v=>v.length>12000)){put('earthBriefStatus','A brief field would exceed its length limit. Download the concept to retain the full record.');return;}
    for(const [k,v] of Object.entries(patch))form.elements[k].value=v;renderBrief();resetCoach();put('earthBriefStatus','Research concept added. ');el('earthBriefStatus').append(anchor('Open proposal brief','#studio'));el('earthBriefStatus').lastChild.removeAttribute('target');
  });
  // Members share only the profile fields they explicitly list.
  let memberRows=[],messages=[],personCursor=null,mailCursor=null,memberMe=null,memberRun=0,msgId='';
  function drawMembers(){
    const q=earthTokens(E().query),score=p=>q.filter(t=>(p.topics+' '+p.methods).toLowerCase().includes(t)).length;
    const entries=[...memberRows].sort((a,b)=>score(b)-score(a));const container=el('earthDirectory'),sel=el('earthRecipient'),prev=sel.value;
    container.replaceChildren();sel.replaceChildren(new Option('Choose a listed researcher',''));
    for(const p of entries){
      sel.add(new Option(p.name,p.id));container.append(actionBar(make('span',p.name+' · '+p.topics+(p.methods?' · '+p.methods:'')+(score(p)?' · '+score(p)+' topic matches':'')),button('Select',()=>{sel.value=p.id;el('earthMessage').focus();},'plain')));
    }
    if(entries.some(r=>r.id===prev))sel.value=prev;
    if(!entries.length)container.append(make('p','No other listed researchers to display.'));
    el('earthMorePeople').hidden=!personCursor;el('earthMoreMail').hidden=!mailCursor;
    const inbox=el('earthInbox');inbox.replaceChildren();
    for(const m of messages){
      const card=make('article','','earth-card');card.append(make('h4',m.name),make('p',new Date(m.date).toLocaleString(),'earth-meta'),make('p',m.text),button('Reply',()=>{
        if(!Array.from(sel.options).some(o=>o.value===m.from))sel.add(new Option(m.name,m.from));sel.value=m.from;el('earthMessage').focus();}));inbox.append(card);
    }
    if(!messages.length)inbox.append(make('p','No messages to display.'));
    el('earthSend').disabled=!memberMe?.profile;el('earthJoin').disabled=!memberMe;el('earthLeave').disabled=!memberMe?.profile;
  }
  async function refreshMembers(){
    const id=++memberRun;put('earthMemberState','Loading your member workspace…');
    try{
      const me=await api('/api/me');if(id!==memberRun)return;memberMe=me;
      if(me.profile){el('earthName').value=me.profile.name;el('earthTopics').value=me.profile.topics;el('earthMethods').value=me.profile.methods;}
      const [d,i]=await Promise.all([api('/api/members'),api('/api/inbox')]);if(id!==memberRun)return;
      personCursor=d.cursor;memberRows=d.rows;mailCursor=i.cursor;messages=i.rows;
      put('earthMemberState',me.profile?'Your profile is listed.':'Your profile is unlisted. You can browse the directory now.');
    }catch(err){if(id!==memberRun)return;memberMe=null;memberRows=[];messages=[];personCursor=null;mailCursor=null;put('earthMemberState',err.message);}drawMembers();
  }
  on('earthRefreshMembers',refreshMembers);
  async function changeProfile(listed){try{await api('/api/profile',{listed,name:el('earthName').value,topics:el('earthTopics').value,methods:el('earthMethods').value});await refreshMembers();}catch(err){put('earthMemberState',err.message);}}
  on('earthJoin',()=>changeProfile(true));on('earthLeave',()=>changeProfile(false));
  on('earthMorePeople',async()=>{try{const d=await api('/api/members?cursor='+encodeURIComponent(personCursor));memberRows.push(...d.rows);personCursor=d.cursor;drawMembers();}catch(err){put('earthMemberState',err.message);}});
  on('earthMoreMail',async()=>{try{const d=await api('/api/inbox?cursor='+encodeURIComponent(mailCursor));messages.push(...d.rows);mailCursor=d.cursor;drawMembers();}catch(err){put('earthMemberState',err.message);}});
  ['earthRecipient','earthMessage'].forEach(id=>el(id).addEventListener('input',()=>{msgId='';}));
  on('earthSend',async()=>{
    const to=el('earthRecipient').value,text=el('earthMessage').value.trim();if(!to||!text){put('earthSendState','Choose a researcher and enter a message.');return;}
    msgId=msgId||Date.now()+'-'+crypto.randomUUID();el('earthSend').disabled=true;
    try{await api('/api/message',{to,text,id:msgId});el('earthMessage').value='';msgId='';put('earthSendState','Message delivered to the member’s Studio inbox.');}catch(err){put('earthSendState',err.message);}finally{el('earthSend').disabled=!memberMe?.profile;}
  });
  window.earthRefresh=()=>{E().query=E().query??'wildfire smoke';el('earthQuery').value=E().query;el('earthSector').value=E().sector;el('earthSkill').value=E().skill;el('earthOutreach').hidden=true;
    tested='';el('earthTestResult').replaceChildren();put('earthLabNote','');put('earthBriefStatus','');paperQ='';++paperRun;currentPapers=[];renderLedger();renderPaperResults();planFields();funding();scholarLinks();findFederal();if(tab==='papers')searchPapers();};
  window.earthRefresh();
})();
