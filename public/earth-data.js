const earthPrograms = [
  {sector:'public',sponsor:'National Science Foundation',title:'Geosciences Core Research',kind:'Research grant',status:'Proposals accepted at any time',due:'Rolling',url:'https://www.nsf.gov/funding/opportunities/geo-core-geosciences-core-research-atmospheric-geospace-earth-ocean/nsf26-516/solicitation',tags:'earth system climate geoscience ocean water hydrology ice cryosphere geology atmosphere atmospheric wildfire smoke aerosols air quality ecology biogeochemistry carbon modeling remote sensing',detail:'For fundamental geoscience. Identify the relevant GEO program, confirm its scope and check your institution’s eligibility.'},
  {sector:'private',sponsor:'Amazon Web Services',title:'Earth on AWS research credits',kind:'Cloud credits',status:'Applications accepted throughout the year',due:'Rolling',url:'https://aws.amazon.com/earth/research-credits/',tags:'earth climate data satellite remote sensing cloud open datasets computing benchmarking wildfire smoke water ocean ice',detail:'For eligible researchers at accredited institutions working with Earth on AWS datasets. Budget for personnel and fieldwork separately.'},
  {sector:'nonprofit',sponsor:'Earthwatch',title:'Field research pre-proposals',kind:'Field expenses',status:'Rolling pre-proposals for projects starting in 2028',due:'Rolling intake for 2028',url:'https://earthwatch.org/research/apply-for-research-funding',tags:'field citizen science community ecology biodiversity climate monitoring coastal forest carbon water participant fieldwork',detail:'Best fit when volunteers can contribute to at least three years of field research. Support covers eligible field expenses. Scientist salaries, overhead and post-field analysis need other support.'},
  {sector:'philanthropy',sponsor:'Heising-Simons Foundation',begins:'2027-05-03',ends:'2027-07-01',title:'Science Events',kind:'Convening support',status:'Future application window',due:'May 3 to July 1, 2027',url:'https://www.hsfoundation.org/guidelines-and-application/',tags:'climate science earth system workshop convening events meeting atmospheric exchange',detail:'Consider for an eligible U.S.-based science event of up to 15 days. Confirm topic and applicant eligibility before organizing a convening.'},
  {sector:'philanthropy',sponsor:'Alfred P. Sloan Foundation',title:'Energy and Environment',kind:'Letter of inquiry',status:'Unsolicited letters of inquiry considered',due:'Check current program guidance',url:'https://sloan.org/programs/research/energy-and-environment',tags:'energy environment decarbonization policy social science economics equity climate transition',detail:'A possible fit for interdisciplinary social science on energy systems. Explain the social science question and confirm fit with the program. A purely physical climate study is outside this program’s scope.'},
  {sector:'public',sponsor:'NASA',ends:'2027-01-15',title:'ROSES-2025 A.18 Geosphere',kind:'Conditional call',status:'Required notice of intent deadline passed',due:'January 15, 2027 only with timely NOI',url:'https://nspires.nasaprs.com/external/solicitations/summary.do?solNum=NNH25ZDA001N-GEO',tags:'solid earth geosphere geology geodesy volcano geophysics',detail:'The November 16, 2026 notice of intent was mandatory. A new team that missed it should treat this as a watch lead.'}
];
const earthLabels={public:'Public agencies',private:'Private industry',nonprofit:'Nonprofits',philanthropy:'Philanthropy'};
const earthDirectories=[
  ['public','Grants.gov','https://www.grants.gov/search-grants','U.S. federal calls'],['public','NASA NSPIRES','https://nspires.nasaprs.com/external/','NASA research solicitations'],['public','NOAA grants','https://www.noaa.gov/organization/acquisition-grants','Weather, climate and oceans'],['public','DOE Office of Science','https://science.osti.gov/grants','Energy and Earth system research'],['public','California Grants Portal','https://www.grants.ca.gov/','State funding'],['public','EU Funding & Tenders','https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/home','European Union opportunities'],
  ['private','Earth on AWS','https://aws.amazon.com/earth/','Industry support and public data'],['nonprofit','National Geographic Society','https://www.nationalgeographic.org/explore/grants-investments/','Current requests for proposals'],['philanthropy','Sloan Foundation','https://sloan.org/grants/apply','Foundation inquiry guidance'],['philanthropy','Heising-Simons Foundation','https://www.hsfoundation.org/guidelines-and-application/','Foundation application windows']
];
const earthStudies=[
  {doi:'10.1021/acsestair.4c00120',title:'Alaska wildfire smoke and surface air quality',shortTitle:true,journal:'ACS ES&T Air',year:2024,authors:[{name:'Tianlang Zhao',aff:'University of Alaska Fairbanks (on this paper)'}],finding:'In Alaska the relationship between aerosol optical depth and surface fine particles depended on the vertical distribution of smoke. The authors evaluated a regional empirical conversion.',setting:'Alaska, satellite observations and surface monitors',theme:'Vertical distribution of smoke',limit:'A conversion evaluated in this setting needs an independent test before transfer.',basis:'Source summary from the published study'},
  {doi:'10.1029/2022JD036808',title:'Smoke injection in three western U.S. wildfire cases',shortTitle:true,journal:'Journal of Geophysical Research: Atmospheres',year:2022,authors:[{name:'Xinxin Ye',aff:'University of California, Los Angeles (on this paper)',orcid:'https://orcid.org/0000-0001-8558-1294'}],finding:'For these three fires, the default model underestimated the fraction of smoke injected above the planetary boundary layer relative to airborne observations.',setting:'Western U.S., three fires, airborne lidar and modeling',theme:'Vertical distribution of smoke',limit:'Injection-height evidence from three fires cannot establish a gain in surface PM₂.₅ prediction across regions.',basis:'Source summary from the published study'}
];
const smokePlan={
  gap:'Do estimates of plume height improve surface smoke exposure predictions for a fire that was excluded from model development?',
  hypothesis:'A model including smoke plume height relative to the mixing layer will have lower event-averaged mean absolute error for surface PM₂.₅ than a column aerosol optical depth model.',
  rival:'Humidity, satellite sampling and ground monitor siting could explain apparent improvement. Compare the models on precisely the same observations and inspect missing retrievals.',
  test:'Fit both models on training fires only. Hold out entire fires and then a region. Compare paired event-level errors in µg/m³ and inspect reversals by humidity and monitor coverage.',
  change:'Narrow the claim if improvement disappears outside the training region or is driven by one event. Ask an atmospheric modeler and a monitoring partner to review the comparison.'
};
const earthBlank=()=>({query:'wildfire smoke',skill:'',sector:'all',papers:[],gap:'',hypothesis:'',rival:'',test:'',change:'',unit:'',csv:''});
function earthImport(value){
  const next=earthBlank();
  if(!value)return next;
  if(typeof value!=='object'||Array.isArray(value))throw Error('Invalid Earth workspace');
  function read(v,limit){if(typeof v!=='string'||v.length>limit)throw Error('Invalid field');return v;}
  next.query=read(value.query,180);next.skill=read(value.skill??'',180);
  if(!['all',...Object.keys(earthLabels)].includes(value.sector))throw Error('Invalid sector');
  next.sector=value.sector;
  for(const k of ['gap','hypothesis','rival','test','change','unit','csv'])next[k]=read(value[k],k==='csv'?120000:5000);
  if(!Array.isArray(value.papers)||value.papers.length>100)throw Error('Invalid papers');
  const ids=new Set();
  next.papers=value.papers.map(p=>{
    const r={};
    for(const k of ['doi','title','setting','theme','finding','limit','basis','direction'])r[k]=read(p[k],3000);
    if(!/^10\.\d{4,9}\/\S+$/i.test(r.doi)||ids.has(r.doi.toLowerCase()))throw Error('Invalid DOI');
    ids.add(r.doi.toLowerCase());
    if(typeof p.checked!=='boolean'||!['Open','Supports','Challenges','Mixed'].includes(r.direction))throw Error('Invalid evidence');
    r.checked=p.checked;return r;
  });
  return next;
}
function earthTokens(query){return [...new Set(query.toLowerCase().replace(/pm[\s._-]*2[.\s_-]*5/g,'pm25').replace(/icesat[ -]?2/g,'icesat2').split(/[^a-z0-9]+/).filter(t=>t.length>1&&!['the','and','for','with','from','into','of','in','on'].includes(t)))];}
function earthMatches(query,sector){
  const words=earthTokens(query),today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  return earthPrograms.filter(r=>(sector==='all'||r.sector===sector)&&(!r.ends||today<=r.ends)).map(r=>{
    const body=new Set(earthTokens(r.title+' '+r.sponsor+' '+r.tags));
    return {...r,status:r.begins&&today>=r.begins?'Scheduled application window · confirm with sponsor':r.status,matched:words.filter(word=>body.has(word))};
  }).filter(r=>(!query.trim()||r.matched.length)).sort((a,b)=>b.matched.length-a.matched.length);
}
function earthTest(csv){
  const lines=csv.trim().split(/\r?\n/).filter(s=>s.trim());
  if((lines.shift()||'').toLowerCase().replace(/\s/g,'')!=='event,observed,baseline,candidate')throw Error('Start with event,observed,baseline,candidate.');
  const groups=new Map();
  for(const [i,line] of lines.entries()){
    const parts=line.split(',').map(v=>v.trim());
    if(parts.length!==4||parts.some(v=>!v)||parts.slice(1).some(v=>!Number.isFinite(Number(v))))throw Error('Check row '+(i+2)+'. Supply one event and three finite numbers.');
    const [id,...nums]=parts, [obs,base,model]=nums.map(Number);
    const g=groups.get(id)||{id,n:0,b:0,c:0};g.n++;g.b+=Math.abs(obs-base);g.c+=Math.abs(obs-model);groups.set(id,g);
  }
  if(!groups.size)throw Error('Add at least one paired observation.');
  const rows=[...groups.values()].map(g=>({...g,b:g.b/g.n,c:g.c/g.n}));
  const mean=k=>rows.reduce((sum,g)=>sum+g[k],0)/rows.length;
  return {rows,b:mean('b'),c:mean('c'),wins:rows.filter(g=>g.c<g.b).length,n:lines.length};
}
