// Shared deterministic editorial rules. No models, credentials or private analyses.
export const VERSION = '2026-11-29.2';
export const SOURCES = Object.freeze({
  'josecpaz.gob.ar': ['Municipalidad de José C. Paz', 3],
  'senado-ba.gov.ar': ['Senado de la Provincia de Buenos Aires', 3],
  'unpaz.edu.ar': ['UNPAZ', 3],
  'unesco.org': ['UNESCO', 3],
  'uil.unesco.org': ['UNESCO Institute for Lifelong Learning', 3],
  'zonanortediario.com.ar': ['Zona Norte Diario', 2],
  'quepasaweb.com.ar': ['Qué Pasa Web', 2],
  'informenorte.com.ar': ['Informe Norte', 2],
  'agenciacomunas.com.ar': ['Agencia Comunas', 2],
  'infocronos.com.ar': ['Infocronos', 2],
});
export const CATEGORIES = {
  educacion: ['Educación', 'Education'], salud: ['Salud', 'Healthcare'],
  infraestructura: ['Obras e infraestructura', 'Public works'], legislativa: ['Actividad legislativa', 'Legislative activity'],
  internacional: ['Relaciones internacionales', 'International relations'], institucional: ['Encuentros institucionales', 'Institutional meetings'],
  programas: ['Programas y servicios', 'Programs and services'],
};
export const STAGES = {realizado:['Realizado','Completed'],en_curso:['En curso','In progress'],anuncio:['Anuncio','Announced']};
export const normal = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function plain(s) {
  return String(s ?? '').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ')
    .replace(/<[^>]*>/g,' ').replace(/&#x([0-9a-f]+);/gi,(_,x)=>String.fromCodePoint(Math.min(parseInt(x,16),0x10ffff)))
    .replace(/&#(\d+);/g,(_,x)=>String.fromCodePoint(Math.min(Number(x),0x10ffff)))
    .replace(/&(?:amp|nbsp|quot|apos|lt|gt);/g,x=>({'&amp;':'&','&nbsp;':' ','&quot;':'"','&apos;':"'",'&lt;':'<','&gt;':'>'}[x]))
    .replace(/\\[nr]/g,' ').replace(/\\"/g,'"').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim();
}
export function sourceUrl(value) {
  try {
    const u=new URL(value); const host=u.hostname.replace(/^www\./,'');
    if(u.protocol!=='https:' || !SOURCES[host] || u.username || u.password || (u.port&&u.port!=='443') || u.pathname==='/')return null;
    u.hash=''; for(const k of [...u.searchParams.keys()])if(/^(utm_|fbclid|gclid)/i.test(k))u.searchParams.delete(k);
    return u.href;
  } catch {return null;}
}
const DIRECT=/\bmario(?:\s+alberto)?\s+ishii\b/;
const ACTION=/\b(inaugur\w*|inauguracion|lanzo|lanzaron|lanzamiento|presento|presentaron|aprobo|aprobaron|sanciono|sancionaron|promulgo|firmo|firmaron|firma|entrego|entregaron|entrega|habilito|habilitaron|habilitacion|abrio|abrieron|apertura|participo|participaron|recibio|recibieron|reunio|reunieron|visito|visitaron|acompan[oa]\w*|encabezo|encabezaron|realizo|realizaron|realizada|comenzo|comenzaron|avanzan|avanzo|avance|ejecucion|construccion|reelecto|designado|convenio|sesion|sesiono|foro|jornada)\b/;
const EXCLUDE=/\b(rumor\w*|trascendidos?|habria|podria|presunt\w*|denunci\w*|acus\w*|polemica|caceria|interna|elecciones|candidato\w*|encuesta\w*|opinion|editorial|repudio|escandalo)\b/;
export function stageFor(title, lead) {
  const h=normal(title), text=normal(lead);
  // Future tense in the headline takes precedence over any past event in the body.
  if(/\b(anunci\w*|proyecta\w*|preve\w*|inaugurara\w*|lanzara\w*|presentara\w*|se realizara|proximamente|propuesta|proyecto de ley)\b/.test(h))return 'anuncio';
  if(/\b(en ejecucion|en construccion|en curso|avanzan|avanza|recorrio.*obra|superviso.*obra)\b/.test(h))return 'en_curso';
  if(/\b(inauguro|inauguraron|inauguracion|lanzo|lanzaron|aprobo|aprobaron|sanciono|firmo|firmaron|firma|entrego|entregaron|habilito|participo|recibio|reunio|visito|acompaño|realizo|realizaron|reelecto|designado)\b/.test(h))return 'realizado';
  if(/\b(se realizara|se inaugurara|se lanzara|anuncio|proximamente)\b/.test(text))return 'anuncio';
  if(/\b(en ejecucion|en construccion|en curso|avanzan)\b/.test(text))return 'en_curso';
  if(/\b(inauguro|inauguraron|acompaño|acompan[oa]\w*|participo|recibio|firmo|firmaron|realizo|realizaron|reelecto|comenzo)\b/.test(text))return 'realizado';
  return null;
}
function categoryFor(text) {
  const n=normal(text);
  if(/\b(senado|legislativ\w*|proyecto de ley|sesion|sancion\w*)\b/.test(n))return 'legislativa';
  if(/salud|hospital|sanitari|oftalm|anteojos/.test(n))return 'salud';
  if(/educaci|escuela|universitari|ninez|infancia|aprendizaje|unesco/.test(n))return 'educacion';
  if(/vivienda|escritura|infraestructura|paviment|hidraulic|obra publica/.test(n))return 'infraestructura';
  if(/internacional|china|shanghai|hermanamiento|delegacion|convenio/.test(n))return 'internacional';
  if(/programa|servicio/.test(n))return 'programas';
  if(/institucional|encuentro|reunion|foro|jornada/.test(n))return 'institucional';
  return null;
}
function words(s,max) {const a=s.split(/\s+/);return a.length<=max?s:a.slice(0,max).join(' ').replace(/[,;:]$/,'')+'…';}
function summaryFor(body,title) {
  const paragraphs=String(body).split(/\\n\\n|\n\s*\n/).map(plain).filter(Boolean);
  const direct=paragraphs.find(s=>DIRECT.test(normal(s))&&ACTION.test(normal(s))&&s.length>70);
  const paragraph=direct || paragraphs.find(s=>ACTION.test(normal(s))&&s.length>70) || title;
  return words(paragraph,34).slice(0,320);
}
export function eventTokens(item) {
  const stop=new Set(('mario alberto ishii jose paz senador bonaerense intendente municipal municipio municipalidad presente presencia acompano inauguro inauguraron inauguracion cuarto primera para desde sobre entre como junto durante nueva nuevo realizo realizado realiza 2026 2027 hoy ayer este esta fueron por con los las del una uno un que sus uso licencia informe norte agencia comunas online doble jornada').split(' '));
  return new Set(normal(item.title+' '+item.summary).match(/[a-z0-9]{3,}/g)?.filter(w=>!stop.has(w))||[]);
}
function eventAnchor(item) {
  const n=normal(item.title+' '+item.summary);
  if(/centro/.test(n)&&/ninez|infancia/.test(n))return 'centro-ninez';
  if(/vision para latinoamerica/.test(n))return 'vision-latinoamerica';
  if(/zoonosis/.test(n)&&/25|aniversario|cuarto de siglo/.test(n))return 'zoonosis-aniversario';
  if(/festival/.test(n)&&/aprendizaje/.test(n))return 'festival-aprendizaje';
  if(/maraton inclusiva/.test(n))return 'maraton-inclusiva';
  if(/foro/.test(normal(item.title))&&/aprendizaje/.test(n))return 'foro-aprendizaje';
  if(/escrituras/.test(n)&&/154/.test(n))return 'escrituras-154';
  return null;
}
export function sameEvent(a,b) {
  if(a.url.replace(/\/$/,'')===b.url.replace(/\/$/,''))return true;
  if(Math.abs(Date.parse(a.date)-Date.parse(b.date))>7*86400000)return false;
  const aa=eventAnchor(a),ba=eventAnchor(b);if(aa&&aa===ba&&a.stage===b.stage)return true;
  const x=eventTokens({...a,summary:''}),y=eventTokens({...b,summary:''}); const intersection=[...x].filter(w=>y.has(w)).length;
  return intersection>=4 && intersection/Math.max(1,Math.min(x.size,y.size))>=0.6;
}
export function validateControls(c) {
  if(!c||c.schemaVersion!==1||typeof c.paused!=='boolean'||!Array.isArray(c.excludedIds)||!Array.isArray(c.excludedUrls)||!Array.isArray(c.excludedTerms)||!c.overrides||typeof c.overrides!=='object'||Array.isArray(c.overrides))throw Error('Invalid editorial controls');
  for(const key of ['excludedIds','excludedUrls','excludedTerms'])if(c[key].some(x=>typeof x!=='string'||x.length>2000)||c[key].length>500)throw Error('Invalid exclusions');
  return c;
}
export async function publicId(url) {
  const data=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(url.replace(/\/$/,'')));
  return 'act-'+[...new Uint8Array(data)].slice(0,10).map(b=>b.toString(16).padStart(2,'0')).join('');
}
export function isExcluded(item,c) {
  return c.excludedIds.includes(item.id)||c.excludedUrls.some(u=>sourceUrl(u)?.replace(/\/$/,'')===item.url.replace(/\/$/,''))||c.excludedTerms.some(s=>s.trim()&&normal(item.title+' '+item.summary).includes(normal(s)));
}
export function topicsFor(text,primary) {
  const n=normal(text),topics=new Set([primary]);
  if(/educaci|escuela|universitari|aprendizaje|biblioteca|unesco/.test(n))topics.add('educacion');
  if(/salud|hospital|sanitari|oftalm|anteojos|oncologi/.test(n))topics.add('salud');
  if(/infraestructura|vivienda|escritura|paviment|hidraulic|obra publica|construccion/.test(n))topics.add('infraestructura');
  if(/programa|servicio|unidad de gestion|colonia municipal/.test(n))topics.add('programas');
  // International scope must describe the event, not merely an official's UNESCO title.
  if(/china|wuhan|hubei|xiangyang|shanghai|paraguay|peru|miraflores|espana|barcelona|mexico|republica dominicana|santo domingo|vaticano|hermanamiento|cooperacion internacional|red de ciudades del aprendizaje de latinoamerica|foro de ciudades del aprendizaje de latinoamerica|foro.{0,240}latinoamerica/.test(n))topics.add('internacional');
  return [...topics].filter(k=>CATEGORIES[k]);
}
export function applyControls(items,c) {
  validateControls(c);
  return items.filter(i=>!isExcluded(i,c)).map(i=>{
    const v=c.overrides[i.id],out={...i};
    if(v){
      for(const k of ['title','summary'])if(typeof v[k]==='string'&&v[k].trim())out[k]=plain(v[k]).slice(0,k==='title'?200:320);
      if(v.translations?.en?.title && v.translations?.en?.summary)out.translations={en:{title:plain(v.translations.en.title).slice(0,200),summary:plain(v.translations.en.summary).slice(0,320)}};
      if(v.topics!==undefined){if(!Array.isArray(v.topics)||!v.topics.length||v.topics.some(k=>!CATEGORIES[k]))throw Error('Invalid topic override');out.topics=[...new Set([out.category,...v.topics])];}
      if(v.image?.permission && /^assets\/activity\/[a-zA-Z0-9_-]+\.(webp|jpg|png)$/.test(v.image.src||'') && v.image.alt && v.image.credit)out.image={src:v.image.src,alt:plain(v.image.alt),credit:plain(v.image.credit)};
      else delete out.image;
    }
    if(!v?.topics)out.topics=[...new Set([...(out.topics||[]),...topicsFor(out.title+' '+out.summary,out.category)])];
    return out;
  });
}
export async function selectActivity(rows,controls,now=new Date()) {
  validateControls(controls); const selected=[]; const rejected={};
  const reject=key=>{rejected[key]=(rejected[key]||0)+1;};
  for(const row of rows) {
    const url=sourceUrl(row.url);
    if(!url){reject('source');continue;}
    const date=Date.parse(row.published_at);
    if(!Number.isFinite(date)||date>+now+300000||date<+now-90*86400000){reject('date');continue;}
    if(row.data_kind!=='observed'||row.analysis_status!=='ready'||row.is_relevant!==true||!['News','Web'].includes(row.platform)||row.text_scope!=='article_body'){reject('evidence');continue;}
    const title=plain(row.title).replace(/\s+[-–—]\s+(?:Municipalidad de José C\. Paz|Informe Norte.*|Agencia Comunas|Zona(?: Norte.*)?|Informe|Qué Pasa.*)$/i,'').replace(/^\.+/,'').trim();
    const body=plain(row.content),lead=body.slice(0,1800),n=normal(title+' '+lead);
    if(title.length<20||title.length>250||body.length<180||!DIRECT.test(n)||!ACTION.test(n)){reject('direct_event');continue;}
    if(EXCLUDE.test(normal(title+' '+lead.slice(0,450)))){reject('editorial');continue;}
    if([...lead.matchAll(/\b20\d{2}\b/g)].some(m=>Number(m[0])>now.getUTCFullYear()+1)){reject('contradictory_date');continue;}
    const category=categoryFor(title+' '+lead.slice(0,300)),stage=stageFor(title,lead);
    if(!category||!stage){reject('uncertain_event');continue;}
    const host=new URL(url).hostname.replace(/^www\./,'');
    selected.push({id:await publicId(url),title:words(title,27),summary:summaryFor(row.content,title),date:new Date(date).toISOString(),category,stage,source:SOURCES[host][0],url,language:'es',_rank:SOURCES[host][1]});
  }
  // Prefer direct institutional sources within the same event; keep exact source dates.
  selected.sort((a,b)=>b._rank-a._rank||Date.parse(b.date)-Date.parse(a.date));
  const unique=[];
  for(const item of selected) {if(unique.some(x=>sameEvent(x,item))){reject('duplicate');continue;}unique.push(item);}
  const items=applyControls(unique.map(({_rank,...x})=>x),controls).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,100);
  return {items,rejected,considered:rows.length};
}
export function validateFeed(feed) {
  if(!feed||feed.schemaVersion!==1||!Array.isArray(feed.items)||feed.items.length>10000||!Number.isFinite(Date.parse(feed.updatedAt)))throw Error('Invalid feed');
  const ids=new Set();
  for(const i of feed.items){
    const allowed=['id','title','summary','date','category','topics','stage','source','url','language','translations','image'];
    if(Object.keys(i).some(k=>!allowed.includes(k))||!/^act-[a-f0-9]{20}$/.test(i.id)||ids.has(i.id)||!sourceUrl(i.url)||!CATEGORIES[i.category]||!STAGES[i.stage]||!Number.isFinite(Date.parse(i.date))||i.language!=='es')throw Error('Unsafe item');
    if(i.topics!==undefined&&(!Array.isArray(i.topics)||!i.topics.length||i.topics.length>Object.keys(CATEGORIES).length||i.topics.some(k=>!CATEGORIES[k])||new Set(i.topics).size!==i.topics.length||!i.topics.includes(i.category)))throw Error('Unsafe topics');
    for(const [k,max] of [['title',220],['summary',340],['source',90]])if(typeof i[k]!=='string'||!i[k].trim()||i[k].length>max||/[<>]/.test(i[k]))throw Error('Unsafe text');
    if(i.translations)for(const [k,max] of [['title',220],['summary',340]])if(typeof i.translations.en?.[k]!=='string'||i.translations.en[k].length>max||/[<>]/.test(i.translations.en[k]))throw Error('Unsafe translation');
    if(i.image&&(!/^assets\/activity\/[\w-]+\.(webp|jpg|png)$/.test(i.image.src)||!i.image.alt||!i.image.credit))throw Error('Unsafe image');
    ids.add(i.id);
  }
  return feed;
}
export function mergeFeed(previous,incoming,controls,now=new Date()) {
  validateFeed(previous);validateFeed(incoming);validateControls(controls);
  // A pause freezes additions, while exclusions/corrections remain effective.
  const fresh=controls.paused?[]:incoming.items;
  const map=new Map(previous.items.map(x=>[x.id,x]));for(const x of fresh)map.set(x.id,x);
  const all=applyControls([...map.values()],controls).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
  const items=[];for(const x of all)if(!items.some(y=>sameEvent(x,y)))items.push(x);
  const final=items;
  if(JSON.stringify(previous.items)===JSON.stringify(final))return previous;
  return validateFeed({schemaVersion:1,updatedAt:now.toISOString(),items:final});
}
