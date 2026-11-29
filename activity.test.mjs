import test from 'node:test';import assert from 'node:assert/strict';
import {selectActivity,sourceUrl,validateFeed,validateControls,mergeFeed,stageFor,publicId,sameEvent} from './activity-rules.mjs';
const now=new Date('2026-11-29T12:00:00Z');
const controls=()=>({schemaVersion:1,paused:false,excludedIds:[],excludedUrls:[],excludedTerms:[],overrides:{}});
const row=(x={})=>({title:'Mario Ishii acompañó la inauguración del Centro de la Niñez',content:'El senador Mario Ishii acompañó la inauguración del Centro de la Niñez y Primera Infancia en el barrio Rincón de Tortuguitas. El espacio cuenta con salas destinadas al cuidado y la educación de niños y niñas.',url:'https://www.zonanortediario.com.ar/2026/centro-ninez/',published_at:'2026-11-23T12:00:00Z',platform:'News',data_kind:'observed',is_relevant:true,analysis_status:'ready',text_scope:'article_body',...x});
const feed=items=>({schemaVersion:1,updatedAt:now.toISOString(),items});
test('accepts evidenced institutional event',async()=>assert.equal((await selectActivity([row()],controls(),now)).items.length,1));
test('rejects social posts, mock content and title-only feeds',async()=>{for(const x of [{platform:'X'},{data_kind:'demo'},{text_scope:'feed_excerpt'},{analysis_status:'pending'}])assert.equal((await selectActivity([row(x)],controls(),now)).items.length,0)});
test('rejects unreliable domains, SSRF and credentials',()=>{for(const u of ['http://josecpaz.gob.ar/x','https://127.0.0.1/x','https://josecpaz.gob.ar.evil.com/x','https://user:pass@josecpaz.gob.ar/x','https://josecpaz.gob.ar:444/x','javascript:alert(1)'])assert.equal(sourceUrl(u),null)});
test('rejects future, stale and contradictory dates',async()=>{for(const x of [{published_at:'2026-12-01'},{published_at:'2025-01-01'},{content:row().content+' José C. Paz, noviembre 2036.'}])assert.equal((await selectActivity([row(x)],controls(),now)).items.length,0)});
test('rejects rumor, opinion and unrelated praise',async()=>{for(const x of [{title:'Mario Ishii habría anunciado una inauguración de hospitales'},{title:'La interna y la cacería de intendentes de Mario Ishii'},{content:'Los vecinos están felices y muy orgullosos de Mario Ishii. '.repeat(5),title:'Mario Ishii y las opiniones de los vecinos'}])assert.equal((await selectActivity([row(x)],controls(),now)).items.length,0)});
test('classifies announcements before past events',()=>{assert.equal(stageFor('Mario Ishii inaugurará un hospital','El año pasado inauguró otra obra'),'anuncio');assert.equal(stageFor('Avanzan las obras del hospital',''),'en_curso');assert.equal(stageFor('Mario Ishii inauguró un hospital',''),'realizado')});
test('deduplicates same event across publishers',async()=>{const {items}=await selectActivity([row(),row({url:'https://quepasaweb.com.ar/centro/',title:'José C. Paz inauguró su cuarto Centro de la Niñez: será gratuito'})],controls(),now);assert.equal(items.length,1)});
test('does not merge separate stages or unrelated events',async()=>{const {items}=await selectActivity([row(),row({title:'Mario Ishii inaugurará el Centro de la Niñez',url:'https://quepasaweb.com.ar/proximo-centro/'})],controls(),now);assert.equal(items.length,2)});
test('output excludes private data and unsanctioned images',async()=>{const {items}=await selectActivity([row({workspace_id:'PRIVATE',analysis_result:{secret:'PRIVATE'},raw_data:{image:'https://evil/image.jpg'}})],controls(),now);assert.ok(!JSON.stringify(items).includes('PRIVATE'));assert.ok(!items[0].image);validateFeed(feed(items))});
test('retains previous snapshot without filler or timestamp churn',async()=>{const {items}=await selectActivity([row()],controls(),now);const prev=feed(items);assert.deepEqual(mergeFeed(prev,feed([]),controls(),new Date('2026-11-30')),prev)});
test('withdraws by id, canonical URL and phrase',async()=>{const {items}=await selectActivity([row()],controls(),now);for(const c of [{...controls(),excludedIds:[items[0].id]},{...controls(),excludedUrls:[items[0].url]},{...controls(),excludedTerms:['Centro de la Niñez']}])assert.equal(mergeFeed(feed(items),feed(items),c,now).items.length,0)});
test('corrections and bilingual text work without models',async()=>{const {items}=await selectActivity([row()],controls(),now);const c=controls();c.overrides[items[0].id]={title:'Apertura del Centro de la Niñez',translations:{en:{title:'Childhood centre opening',summary:'Mario Ishii attended the opening.'}}};const final=mergeFeed(feed(items),feed(items),c,now);assert.equal(final.items[0].translations.en.title,'Childhood centre opening');assert.equal(final.items[0].title,'Apertura del Centro de la Niñez')});
test('pause freezes additions but still honors withdrawals',async()=>{const {items}=await selectActivity([row()],controls(),now);assert.equal(mergeFeed(feed([]),feed(items),{...controls(),paused:true},now).items.length,0);assert.equal(mergeFeed(feed(items),feed(items),{...controls(),paused:true,excludedIds:[items[0].id]},now).items.length,0)});
test('rejects malformed export, private fields and injected markup',async()=>{const {items}=await selectActivity([row()],controls(),now);assert.throws(()=>validateFeed(feed([{...items[0],secret:'leak'}])));assert.throws(()=>validateFeed(feed([{...items[0],title:'<script>test</script>'}])));assert.throws(()=>validateControls({}));assert.throws(()=>validateFeed({items:[]}))});
test('stable IDs, tracking removal and distinct dates',async()=>{assert.equal(sourceUrl('https://informenorte.com.ar/x/?utm_source=a'),'https://informenorte.com.ar/x/');assert.equal(await publicId('https://informenorte.com.ar/x/'),await publicId('https://informenorte.com.ar/x'))});

// End-to-end publisher checks in disposable directories; production is never edited.
import {mkdtemp,readFile,writeFile,cp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';import {join} from 'node:path';import {spawnSync} from 'node:child_process';
async function pipelineCase(previous,exported,config,{fail=false,paused=false}={}){
 const dir=await mkdtemp(join(tmpdir(),'ishii-activity-test-'));
 try{
  for(const name of ['activity-rules.mjs','activity-pipeline.mjs'])await cp(new URL(name,import.meta.url),join(dir,name));
  await writeFile(join(dir,'activity.json'),JSON.stringify(previous));
  await writeFile(join(dir,'activity-controls.json'),JSON.stringify(config));
  await writeFile(join(dir,'export.json'),JSON.stringify(exported));
  await writeFile(join(dir,'harness.mjs'),`import {readFileSync} from 'node:fs';
process.env.ACTIONS_ID_TOKEN_REQUEST_URL='https://example.test/oidc';
process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN='test-fixture-no-credentials';
delete process.env.GITHUB_STEP_SUMMARY;
globalThis.fetch=async url=>{
 if(${paused})throw Error('Paused publisher must not fetch');
 if(String(url).startsWith('https://example.test/oidc'))return new Response(JSON.stringify({value:'test-fixture-no-credentials'}));
 return ${fail}?new Response('unavailable',{status:503}):new Response(readFileSync('export.json','utf8'));
};
await import('./activity-pipeline.mjs');`);
  const run=spawnSync(process.execPath,['harness.mjs'],{cwd:dir,encoding:'utf8',timeout:15000});
  return {status:run.status,output:run.stdout,error:run.stderr,feed:JSON.parse(await readFile(join(dir,'activity.json'),'utf8'))};
 }finally{await rm(dir,{recursive:true,force:true});}
}
test('publisher writes a valid new item atomically in an isolated copy',async()=>{const {items}=await selectActivity([row()],controls(),now);const result=await pipelineCase(feed([]),feed(items),controls());assert.equal(result.status,0);assert.equal(result.feed.items.length,1);assert.match(result.output,/"changed":true/)});
test('publisher preserves exact snapshot after upstream retries fail',async()=>{const {items}=await selectActivity([row()],controls(),now);const previous=feed(items),result=await pipelineCase(previous,feed([]),controls(),{fail:true});assert.equal(result.status,1);assert.deepEqual(result.feed,previous)});
test('publisher blocks private fields from an upstream response',async()=>{const {items}=await selectActivity([row()],controls(),now);const result=await pipelineCase(feed([]),feed([{...items[0],private_analysis:'MUST_NOT_PUBLISH'}]),controls());assert.equal(result.status,1);assert.equal(result.feed.items.length,0);assert.ok(!JSON.stringify(result.feed).includes('MUST_NOT_PUBLISH'))});
test('publisher applies an editorial withdrawal even during source failure',async()=>{const {items}=await selectActivity([row()],controls(),now);const c={...controls(),excludedIds:[items[0].id]},result=await pipelineCase(feed(items),feed([]),c,{fail:true});assert.equal(result.status,1);assert.equal(result.feed.items.length,0)});
test('paused publisher makes no upstream requests',async()=>{const {items}=await selectActivity([row()],controls(),now);const result=await pipelineCase(feed(items),feed([]),{...controls(),paused:true},{paused:true});assert.equal(result.status,0);assert.deepEqual(result.feed,feed(items))});
