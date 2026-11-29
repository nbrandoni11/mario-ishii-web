/* Public presentation only. No private services or keys are requested by visitors. */
window.InstitutionalActivity=(()=>{
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const categories={educacion:['Educación','Education'],salud:['Salud','Healthcare'],infraestructura:['Obras e infraestructura','Public works'],legislativa:['Actividad legislativa','Legislative activity'],internacional:['Relaciones internacionales','International relations'],institucional:['Encuentros institucionales','Institutional meetings'],programas:['Programas y servicios','Programs and services']};
  const stages={realizado:['Realizado','Completed'],en_curso:['En curso','In progress'],anuncio:['Anuncio','Announced']};
  const hosts=['josecpaz.gob.ar','senado-ba.gov.ar','unpaz.edu.ar','unesco.org','uil.unesco.org','zonanortediario.com.ar','quepasaweb.com.ar','informenorte.com.ar','agenciacomunas.com.ar','infocronos.com.ar'];
  let cached=null,inflight=null;
  function safeUrl(s){try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&(!u.port||u.port==='443')&&hosts.includes(u.hostname.replace(/^www\./,''))?u.href:null}catch{return null}}
  function valid(f){if(f?.schemaVersion!==1||!Array.isArray(f.items)||f.items.length>10000)throw Error('Invalid feed');return f.items.filter(i=>/^act-[a-f0-9]{20}$/.test(i.id)&&safeUrl(i.url)&&categories[i.category]&&stages[i.stage]&&Number.isFinite(Date.parse(i.date))&&['title','summary','source'].every(k=>typeof i[k]==='string'&&i[k].length<350));}
  async function load(){
    if(cached)return cached;
    if(!inflight)inflight=fetch('activity.json',{cache:'no-cache',signal:AbortSignal.timeout(8000)}).then(async r=>{if(!r.ok)throw Error('Unavailable');const raw=await r.text();if(raw.length>5000000)throw Error('Oversize');return cached=valid(JSON.parse(raw));}).finally(()=>{inflight=null;});
    return inflight;
  }
  function shell(language,history=false){const es=language==='es';
    return `<section class="institutional-activity ${history?'activity-history':'activity-preview'}" aria-labelledby="activity-heading"><div class="activity-heading"><div><h${history?'1':'2'} id="activity-heading">${es?'Actividad institucional':'Institutional activity'}</h${history?'1':'2'}><p>${history?(es?'Novedades y acontecimientos, con sus fuentes originales.':'Recent events and developments, with original sources.'):(es?'Una selección de su actividad reciente.':'A selection of his recent institutional activity.')}</p></div>${history?`<a class="activity-all" href="#inicio">${es?'Volver al inicio':'Back to home'}</a>`:`<a class="activity-all" href="#actividad">${es?'Ver toda la actividad':'View all activity'}</a>`}</div>${history?`<div class="activity-filter"><label for="activity-category">${es?'Tema':'Topic'}</label><select id="activity-category"><option value="">${es?'Todos los temas':'All topics'}</option>${Object.entries(categories).map(([id,label])=>`<option value="${id}">${label[es?0:1]}</option>`).join('')}</select></div>`:''}<div id="activity-content" aria-busy="true"><p class="activity-message" role="status">${es?'Cargando actividad…':'Loading activity…'}</p></div></section>`;
  }
  function itemHtml(item,language,history){
    const es=language==='es',translated=!es&&item.translations?.en;
    const title=translated?.title||item.title,summary=translated?.summary||item.summary;
    const date=new Intl.DateTimeFormat(es?'es-AR':'en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'America/Argentina/Buenos_Aires'}).format(new Date(item.date));
    const image=item.image;
    const permittedImage=image&&/^assets\/activity\/[\w-]+\.(webp|jpg|png)$/.test(image.src)&&image.alt&&image.credit;
    return `<li><article class="activity-entry ${permittedImage?'activity-with-image':''}"><div class="activity-entry-date"><time datetime="${escape(item.date)}">${escape(date)}</time><span>${stages[item.stage][es?0:1]}</span></div>${permittedImage?`<figure><img src="${escape(image.src)}" alt="${escape(image.alt)}" loading="lazy" decoding="async" width="360" height="240"><figcaption>${escape(image.credit)}</figcaption></figure>`:''}<div class="activity-entry-body"><p class="activity-category">${categories[item.category][es?0:1]}</p><h${history?'2':'3'}><a href="${escape(safeUrl(item.url))}" target="_blank" rel="noopener noreferrer" lang="${translated?'en':'es'}">${escape(title)}</a></h${history?'2':'3'}><p class="activity-summary" lang="${translated?'en':'es'}">${escape(summary)}</p><p class="activity-source">${es?'Fuente':'Source'}: <a href="${escape(safeUrl(item.url))}" target="_blank" rel="noopener noreferrer">${escape(item.source)}</a>${!es&&!translated?' · Spanish-language source':''}</p></div></article></li>`;
  }
  async function mount(language,history=false){
    const container=document.getElementById('activity-content');if(!container)return;
    const es=language==='es';
    try{
      const all=await load();if(!container.isConnected)return;
      let category='',visible=12;
      const draw=()=>{
        const filtered=all.filter(i=>!category||i.category===category),items=filtered.slice(0,history?visible:3);
        container.innerHTML=items.length?`<ol class="activity-list">${items.map(i=>itemHtml(i,language,history)).join('')}</ol>${history&&filtered.length>visible?`<button class="activity-more" type="button">${es?'Ver más actividad':'Show more activity'}</button>`:''}`:`<p class="activity-message" role="status">${es?'Todavía no hay publicaciones en esta selección.':'No publications in this selection yet.'}</p>`;
        container.setAttribute('aria-busy','false');
        container.querySelector('.activity-more')?.addEventListener('click',()=>{visible+=12;draw();container.querySelectorAll('article')[visible-12]?.querySelector('a')?.focus();});
      };
      draw();document.getElementById('activity-category')?.addEventListener('change',e=>{category=e.target.value;visible=12;draw();});
    }catch{if(container.isConnected){container.innerHTML=`<p class="activity-message" role="status">${es?'La actividad institucional no está disponible en este momento.':'Institutional activity is temporarily unavailable.'}</p>`;container.setAttribute('aria-busy','false');}}
  }
  return {shell,mount};
})();
