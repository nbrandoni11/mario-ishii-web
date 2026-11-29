// Deployed only as ishii-public-activity. No writes, migrations or model calls.
import {createRemoteJWKSet,jwtVerify} from 'npm:jose@5.9.6';
import {selectActivity,validateFeed} from './activity-rules.mjs';
const jwks=createRemoteJWKSet(new URL('https://token.actions.githubusercontent.com/.well-known/jwks'));
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
let cache:{until:number;value:unknown}|null=null;
async function authorize(req:Request){
 const auth=req.headers.get('Authorization')||'';
 if(!/^Bearer [^\s]{1,14000}$/.test(auth))throw Error('Unauthorized');
 const {payload}=await jwtVerify(auth.slice(7),jwks,{issuer:'https://token.actions.githubusercontent.com',audience:'ishii-public-activity-v1',algorithms:['RS256'],clockTolerance:15});
 if(payload.repository_id!=='1443787011'||payload.repository!=='nbrandoni11/mario-ishii-web'||payload.ref!=='refs/heads/main'||payload.workflow_ref!=='nbrandoni11/mario-ishii-web/.github/workflows/actividad.yml@refs/heads/main'||!['schedule','workflow_dispatch','push'].includes(String(payload.event_name)))throw Error('Unauthorized');
}
async function boundedJson(response:Response,max=3000000){
 if(!response.ok)throw Error('Upstream unavailable');
 const reader=response.body?.getReader();if(!reader)throw Error('No body');let size=0,text='';const dec=new TextDecoder();
 for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>max){await reader.cancel();throw Error('Oversize');}text+=dec.decode(value,{stream:true});}return JSON.parse(text);
}
async function snapshot(){
 if(cache&&cache.until>Date.now())return cache.value;
 // Public controls are separately validated; no request parameters become database filters.
 const control=await boundedJson(await fetch('https://raw.githubusercontent.com/nbrandoni11/mario-ishii-web/main/activity-controls.json',{signal:AbortSignal.timeout(8000)}),100000);
 const origin=Deno.env.get('SUPABASE_URL')!,key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
 const headers={apikey:key,Authorization:`Bearer ${key}`};
 const workspaces=await boundedJson(await fetch(origin+'/rest/v1/workspaces?select=id&slug=eq.jcp&limit=1',{headers,signal:AbortSignal.timeout(8000)}));
 if(workspaces.length!==1)throw Error('Workspace unavailable');
 const cutoff=new Date(Date.now()-90*86400000).toISOString();
 const params=new URLSearchParams({select:'title,content,url,published_at,platform,data_kind,is_relevant,analysis_status,raw_data->>text_scope',workspace_id:'eq.'+workspaces[0].id,data_kind:'eq.observed',platform:'in.(News,Web)',is_relevant:'eq.true',analysis_status:'eq.ready',published_at:'gte.'+cutoff,order:'published_at.desc',limit:'400'});
 const rows=await boundedJson(await fetch(origin+'/rest/v1/content_items?'+params,{headers,signal:AbortSignal.timeout(10000)}));
 const result=await selectActivity(rows,control);
 const value=validateFeed({schemaVersion:1,updatedAt:new Date().toISOString(),items:result.items});
 console.log(JSON.stringify({considered:result.considered,selected:result.items.length,rejected:result.rejected}));
 cache={until:Date.now()+300000,value};return value;
}
Deno.serve(async req=>{
 if(req.method!=='GET')return json({error:'Method not allowed'},405);
 try{await authorize(req);}catch{return json({error:'Unauthorized'},401);}
 if(new URL(req.url).search)return json({error:'Parameters not accepted'},400);
 try{return json(await snapshot());}catch{return json({error:'Export temporarily unavailable'},503);}
});
