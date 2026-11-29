import {readFile,writeFile,rename,appendFile} from 'node:fs/promises';
import {validateFeed,validateControls,mergeFeed,VERSION} from './activity-rules.mjs';
const ENDPOINT='https://wtwalyyraubnbyelgzwi.supabase.co/functions/v1/ishii-public-activity';
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function request(url,options={}) {
  for(let attempt=0;attempt<3;attempt++){
    try{const response=await fetch(url,{...options,signal:AbortSignal.timeout(25000),redirect:'error'});
      if(!response.ok)throw Error(`HTTP ${response.status}`);
      const text=await response.text();if(text.length>5000000)throw Error('Oversized response');
      return JSON.parse(text);
    }catch(e){if(attempt===2)throw e;await sleep(1000*2**attempt);}
  }
}
async function oidcToken() {
  const url=process.env.ACTIONS_ID_TOKEN_REQUEST_URL;
  const auth=process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
  if(!url||!auth)throw Error('GitHub OIDC unavailable');
  const u=new URL(url);u.searchParams.set('audience','ishii-public-activity-v1');
  const json=await request(u,{headers:{Authorization:`Bearer ${auth}`}});
  if(typeof json.value!=='string')throw Error('Missing OIDC token');return json.value;
}
async function main(){
  const previous=validateFeed(JSON.parse(await readFile('activity.json','utf8')));
  const controls=validateControls(JSON.parse(await readFile('activity-controls.json','utf8')));
  let incoming={schemaVersion:1,updatedAt:previous.updatedAt,items:[]},fetchError=null;
  if(!controls.paused){try{
    const token=await oidcToken();
    const response=await request(ENDPOINT,{headers:{Authorization:`Bearer ${token}`,Accept:'application/json'}});
    incoming=validateFeed(response);
  }catch(e){fetchError=e;}}
  // Apply withdrawals even when upstream is unavailable. Only validated snapshots are replaced.
  const merged=mergeFeed(previous,incoming,controls);
  const changed=JSON.stringify(merged)!==JSON.stringify(previous);
  if(changed){await writeFile('activity.json.next',JSON.stringify(merged,null,2)+'\n');await rename('activity.json.next','activity.json');}
  const report={rules:VERSION,result:fetchError?'source_unavailable':controls.paused?'paused':'ok',changed,publications:merged.items.length,newCandidates:incoming.items.length};
  console.log(JSON.stringify(report));
  if(process.env.GITHUB_STEP_SUMMARY)await appendFile(process.env.GITHUB_STEP_SUMMARY,`## Actividad institucional\n\nEstado: ${report.result}\n\nPublicaciones: ${report.publications}. Cambios: ${changed?'sí':'no'}. Reglas: ${VERSION}.\n`);
  if(fetchError){console.error('Export unavailable; retained last valid publications. No source data or credentials logged.');process.exitCode=1;}
}
main().catch(()=>{console.error('Validation failed; last valid file retained.');process.exitCode=1;});
