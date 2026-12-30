'use strict';
const $=s=>document.querySelector(s), el=(tag,t)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e};
if (document.querySelector('#editor')) {
const key='pd3-crew-archive-v1';
const weaponCatalog=typeof PD3_CATALOG==='object'?PD3_CATALOG.entries:typeof PD3_GEAR==='undefined'?[]:PD3_GEAR;
const weaponNames=(slot,fallback)=>weaponCatalog.length?weaponCatalog.filter(x=>x.slot===slot&&!x.lockedDlc).map(x=>x.name).join('|'):fallback;
const defs=[
 ['Primaria',[['primary','Modello',weaponNames('primary','CAR-4|VF-7S|KU-59|SA A144|Reinfeld 880')],['primaryMuzzle','Volata / silenziatore'],['primarySight','Ottica'],['primaryMag','Caricatore'],['primaryOther','Altre modifiche']]],
 ['Secondaria',[['secondary','Modello',weaponNames('secondary','Signature 40|Stryk 7|J&M Castigo 44|SP Model 11')],['secondaryMuzzle','Volata / silenziatore'],['secondarySight','Ottica'],['secondaryMag','Caricatore'],['secondaryOther','Altre modifiche']]],
 ['Protezione',[['armor','Armatura','Medtech|Mercenario'],['plates','Piastre / configurazione'],['overkill','Arma Overkill']]],
 ['Equipaggiamento',[['tool','Gadget','ECM Jammer|MicroCam|Sensore di movimento'],['deployable','Piazzabile','Borsa armatura|Borsa munizioni|Borsa medica'],['throwable','Lanciabile'],['role','Ruolo (modifica in Abilità)']]]
];
for(const [heading,fields] of defs){const box=el('section');box.className='card gear-card';box.dataset.step=['Primaria','Secondaria'].includes(heading)?'1':'2';box.append(el('h3',heading));const group=el('div');group.className='fields';if(['Protezione','Equipaggiamento'].includes(heading)){const details=el('details');details.append(el('summary',heading==='Protezione'?'Armatura, piastre e Overkill':'Gadget, piazzabile e lanciabile'),group);box.append(details)}else box.append(group);for(const [key,label,opts] of fields){const l=el('label',label),input=el('input');input.name=key;input.maxLength=160;l.append(input);group.append(l);if(opts){const dl=el('datalist');dl.id='opts-'+key;for(const v of opts.split('|')){const o=el('option');o.value=v;dl.append(o)}input.setAttribute('list',dl.id);group.append(dl)}}$('#gear').append(box)}
const form=$('#editor'), field=n=>form.elements.namedItem(n);
const fields=['name','style','budget','patch','notes',...defs.flatMap(([,a])=>a.map(([k])=>k))];
const uid=()=>globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2);
function clean(s){if(!s||typeof s.name!=='string'||!s.name.trim())return null;const x={id:typeof s.id==='string'?s.id:uid()}; for(const k of fields){x[k]=typeof s[k]==='string'||typeof s[k]==='number'?String(s[k]).slice(0,3000):''}x.name=x.name.trim().slice(0,90); x.budget=String(Math.min(200,Math.max(0,Math.trunc(Number(x.budget)||0))));if(!['Stealth','Loud','Ibrida'].includes(x.style))x.style='Stealth';x.skills=(Array.isArray(s.skills)?s.skills:[]).slice(0,100).filter(y=>y&&typeof y.name==='string'&&y.name.trim()).map(y=>({name:y.name.trim().slice(0,120),skillId:typeof y.skillId==='string'?y.skillId.slice(0,100):undefined,rank:['Asso','Gratis','Equipaggiata'].includes(y.rank)?y.rank:'Base',cost:Math.min(99,Math.max(0,Math.trunc(Number(y.cost)||0)))}));x.skillsVersion=String(s.skillsVersion)==='3'?'3':'';x.attachments=cleanParts(s.attachments);return x}
function cleanParts(value){const out={};for(const slot of ['primary','secondary','overkill']){const src=value?.[slot];if(!src||typeof src!=='object')continue;const rows=Object.entries(src).filter(([k,v])=>/^[a-z][A-Za-z0-9]{0,30}$/.test(k)&&!['constructor','prototype'].includes(k)&&typeof v==='string'&&v.length<=140).slice(0,30);if(rows.length)out[slot]=Object.fromEntries(rows)}return out}
let builds=[],id=null,dirty=false,editorParts={};let toast;const say=t=>{const st=$('#status');st.textContent=t;st.hidden=false;clearTimeout(toast);toast=setTimeout(()=>{st.hidden=true},3600)};
try{const a=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(a))builds=a.map(clean).filter(Boolean)}catch{say('Archivio non leggibile: importa un backup.')}
const persist=next=>{try{localStorage.setItem(key,JSON.stringify(next));builds=next;return true}catch{say('Salvataggio non riuscito: spazio o permessi del browser insufficienti.');return false}};
function readSaved(){try{const a=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(a)?a.map(clean).filter(Boolean):builds}catch{return builds}}
function guard(){return !dirty||confirm('Scartare le modifiche non salvate?')}
const stageNames=['Approccio','Armi','Equipaggiamento','Riepilogo'];
const nameDialog=$('#nameDialog'),nameEntry=$('#buildName'),budgetEntry=$('#newBudget');
let step=0, nameMode='new', archiveFilter='Tutti', archiveScroll=0;
const narrow=()=>matchMedia('(max-width: 760px)').matches;
function selectStep(n){
 step=Math.max(0,Math.min(3,n));$('#stepCounter').textContent='PASSO '+(step+1)+' / 4';
 $('#editorTitle').textContent=field('name').value||'Nuovo loadout';
 $('#approach').hidden=step!==0;$('#gear').hidden=step!==1&&step!==2;$('#review').hidden=step!==3;
 for(const card of $('#gear').children)card.hidden=Number(card.dataset.step)!==step;
 for(const [i,button] of [...$('#stepTabs').children].entries())if(i===step)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
 for(const button of $('#approachPicker').children)button.setAttribute('aria-pressed',String(button.dataset.value===field('style').value));
 $('#previousStep').textContent=step?'Indietro':'Chiudi';$('#nextStep').hidden=step===3;$('#saveBuild').hidden=step!==3;
 if(step===3){
  const review=$('#reviewGear');review.replaceChildren();
  for(const [k,name] of [['primary','Primaria'],['secondary','Secondaria'],['overkill','Overkill'],['style','Approccio'],['role','Ruolo'],['budget','Punti abilità'],['armor','Armatura'],['plates','Piastre'],['tool','Gadget'],['deployable','Piazzabile'],['throwable','Lanciabile']]){
   const item=el('div');item.className='review-item';item.dataset.field=k;
   const dt=el('dt',name),dd=el('dd',field(k).value||'—');item.append(dt,dd);review.append(item);
   if(k==='plates'){
     const raw=field(k).value, mult=raw.match(/^(\d+)\s*[×x]\s*(Resistente|Adattiva|Impatto)$/i), types=mult?Array.from({length:Math.min(4,Number(mult[1]))},()=>mult[2]):raw.split(' / ').filter(x=>['Resistente','Impatto','Adattiva'].includes(x));
     if(types.length){const bars=el('span');bars.className='review-plates';bars.setAttribute('aria-hidden','true');for(const t of types){const part=el('i');part.dataset.plate=t;bars.append(part)}dd.prepend(bars)}
   }
   if(['primary','secondary','overkill'].includes(k)){
    item.classList.add('review-gun');
    const w=findModel(k),picks=editorParts[k]??{}, selected=w?.fixedPerk?[w.fixedPerk]:Object.entries(picks).filter(([g,v])=>(g.startsWith('perk')||g==='ammo')&&w?.choices?.[g]?.includes(v)).map(([,v])=>v);
    if(w?.img){const row=el('span');row.className='review-weapon-box';const im=el('img');im.src=w.img;im.alt='';row.append(im,el('span',field(k).value));dd.replaceChildren(row)}
    for(const id of selected)dd.append(specialtyBadge(id));
   }else if(['armor','tool','deployable','throwable'].includes(k)){
    const gear=equipmentFor(k,field(k).value);if(gear?.img){const row=el('span');row.className='review-equipment';const im=el('img');im.src=gear.img;im.alt='';row.append(im,el('span',field(k).value));dd.replaceChildren(row)}
   }else if(k==='role'){
    const role=PD3_SKILLS_V3.roles.find(r=>r.label===field(k).value||r.name===field(k).value);if(role?.icon){const row=el('span');row.className='review-role';const im=el('img');im.src=role.icon;im.alt='';row.append(im,el('span',field(k).value));dd.replaceChildren(row)}
   }else if(k==='budget'){
    const saved=builds.find(b=>b.id===id);const used=saved?.skills?.reduce((n,sk)=>n+sk.cost,0)??0,total=Number(field(k).value)||0;const box=el('span');box.className='review-points';const ring=el('span');ring.className='points-ring';ring.style.setProperty('--p',String(Math.min(100,Math.max(0,total?used/total*100:0)))+'%');ring.append(el('strong',used+'/'+total));box.append(ring,el('small','PUNTI ASSEGNATI'));dd.replaceChildren(box);
   }
  }
  const prices=Object.fromEntries(['primary','secondary','overkill','armor','plates','tool','deployable','throwable'].map(k=>[k,field(k).value]));
  PD3_BUILD_COSTS.render($('#buildCost'),{...prices,attachments:editorParts},PD3_CATALOG);
 }
 const panel=step===0?$('#approach'):step===3?$('#review'):$('#gear');
 if(panel?.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)panel.animate([{opacity:.72,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:180,easing:'cubic-bezier(.2,.7,.25,1)'});
}
for(const [i,name] of stageNames.entries()){const b=el('button');b.type='button';b.setAttribute('aria-label',name);const full=el('span',name);full.className='step-full';const short=el('span',['Approccio','Armi','Equip.','Riepilogo'][i]);short.className='step-short';short.setAttribute('aria-hidden','true');b.append(full,short);b.onclick=()=>selectStep(i);$('#stepTabs').append(b)}
for(const [value,brief] of [['Stealth','Senza farti notare'],['Loud','Pronto allo scontro'],['Ibrida','Parti in stealth, pronto al loud']]){
 const b=el('button',value);b.type='button';b.dataset.value=value;b.append(el('small',brief));b.onclick=()=>{field('style').value=value;dirty=true;selectStep(1)};$('#approachPicker').append(b)
}
function show(a,shownStep=0){
 id=a?.id??null;editorParts=cleanParts(a?.attachments);
 for(const k of fields)if(field(k))field(k).value=a?.[k]??({style:'Stealth',budget:'50'}[k]??'');
 field('role').readOnly=a?.skillsVersion==='3';
 $('#openSkills').href=id?'./abilita.html?loadout='+encodeURIComponent(id):'./abilita.html';
 $('#openSkills').hidden=!id;$('#skillHint').hidden=!!id;$('#remove').hidden=!id;$('#duplicate').hidden=!id;
 dirty=false;list();form.hidden=!a;document.body.classList.toggle('editor-open',Boolean(a));if(a)selectStep(shownStep)
}
function snapshot(){const saved=readSaved().find(b=>b.id===id);return clean({...saved,id:id??uid(),attachments:editorParts,...Object.fromEntries(fields.filter(k=>field(k)).map(k=>[k,saved&&(k==='budget'||(k==='role'&&saved.skillsVersion==='3'))?saved[k]:field(k).value]))})}
function list(){const l=$('#list');l.replaceChildren();$('#count').textContent=builds.length;
 const filters=['Tutti','Stealth','Loud','Ibrida'];const visible=PD3_V3_STORE.orderBuilds(builds).filter(b=>archiveFilter==='Tutti'||b.style===archiveFilter);
 const filterBar=$('#archiveFilters');filterBar.replaceChildren();
 for(const f of filters){const b=el('button',f);b.type='button';b.className='archive-filter';b.setAttribute('aria-pressed',String(f===archiveFilter));b.onclick=()=>{archiveFilter=f;list()};filterBar.append(b)}
 const fc=$('#archiveFilterCount');fc.hidden=archiveFilter==='Tutti';fc.textContent=visible.length+' / '+builds.length+' loadout';
 if(!visible.length)l.append(el('small',builds.length?'Nessun loadout corrisponde a questo filtro.':'Nessun loadout salvato.'));
 for(const b of visible){const btn=el('button');btn.className='btnList';btn.type='button';btn.dataset.style=b.style;btn.dataset.variant=PD3_V3_STORE.isSniperName(b.name)?'sniper':b.style.toLowerCase();btn.setAttribute('aria-current',String(b.id===id));
 const thumb=el('span');thumb.className='preset-thumb';const w=weaponCatalog.find(x=>x.name===b.primary&&x.slot==='primary');if(w?.img){const im=el('img');im.src=w.img;im.alt='';im.loading='lazy';thumb.append(im)}else{thumb.textContent='—'}
 const info=el('span');info.className='preset-info';const text=el('strong',b.name);text.className='preset-name';const meta=el('small');meta.className='preset-meta';const kind=el('span',b.style);kind.className='preset-type';meta.append(kind);const primary=el('span',b.primary||'Equipaggiamento da configurare');primary.className='preset-weapon-name';info.append(primary);
 if(b.skillsVersion==='3'){const role=el('span');role.className='preset-role';const r=PD3_SKILLS_V3.roles.find(r=>r.label===b.role||r.name===b.role);if(r?.icon){const im=el('img');im.src=r.icon;im.alt='';im.loading='lazy';role.append(im)}role.append(el('span',b.role));const used=b.skills.reduce((n,s)=>n+s.cost,0);const pts=el('span');pts.className='preset-points';const meter=el('span');meter.className='preset-meter';meter.setAttribute('aria-hidden','true');const fill=el('i');fill.style.width=(Math.max(0,Math.min(1,used/(Number(b.budget)||1)))*100)+'%';meter.append(fill);pts.append(meter,el('span',used+'/'+b.budget+' pt'));meta.append(role,pts)}
 info.replaceChildren(text,primary);btn.append(thumb,info,meta);btn.onclick=()=>{if(guard()){if(narrow())archiveScroll=window.scrollY;show(b,3);if(narrow()){window.scrollTo(0,0);if(form.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)form.animate([{opacity:.7,transform:'translateX(14px)'},{opacity:1,transform:'translateX(0)'}],{duration:230,easing:'cubic-bezier(.2,.7,.25,1)'})}else {form.scrollIntoView({block:'nearest'});say('Aperto: '+b.name)}}};l.append(btn)}
}
function openName(mode){
 nameMode=mode; nameEntry.value=mode==='new'?'':field('name').value;budgetEntry.value=mode==='new'?50:field('budget').value;
 $('#nameTitle').textContent=mode==='new'?'Nuovo loadout':'Rinomina loadout';
 $('#newBudgetLabel').hidden=mode!=='new';budgetEntry.disabled=mode!=='new';
 $('#confirmName').textContent=mode==='new'?'Inizia':'Conferma';nameDialog.showModal();nameEntry.focus();
}
$('#nameForm').onsubmit=e=>{
 e.preventDefault();const name=nameEntry.value.trim();if(!name){nameEntry.focus();return}
 if(nameMode==='new'){show({name,style:'Stealth',budget:budgetEntry.value},0);}
 else{field('name').value=name;selectStep(step)}
 dirty=true;nameDialog.close();form.scrollIntoView({block:'nearest'});
};
$('#closeName').onclick=()=>nameDialog.close();$('#rename').onclick=()=>openName('rename');
$('#archiveBack').onclick=()=>{if(guard()){show(null);requestAnimationFrame(()=>window.scrollTo(0,archiveScroll))}};
$('#previousStep').onclick=()=>{if(step>0)selectStep(step-1);else if(guard()){show(null);if(narrow())requestAnimationFrame(()=>window.scrollTo(0,archiveScroll))}};
$('#nextStep').onclick=()=>selectStep(step+1);
form.addEventListener('input',()=>{dirty=true});
form.onsubmit=e=>{e.preventDefault();if(step!==3)return;const x=snapshot();if(!x)return;if(persist([x,...readSaved().filter(b=>b.id!==x.id)])){show(x,3);say('Salvato: '+x.name)}};
$('#new').onclick=()=>{if(guard()){if(narrow())archiveScroll=window.scrollY;openName('new')}};
$('#duplicate').onclick=()=>{const x=snapshot();if(!x)return;const y={...x,id:uid(),name:(x.name.slice(0,80)+' (copia)')};if(persist([y,...readSaved()])){show(y,3);say('Copia salvata: '+y.name)}};
$('#remove').onclick=()=>{if(id&&confirm('Eliminare questo loadout dall’archivio?')&&persist(readSaved().filter(b=>b.id!==id))){show(null);say('Loadout eliminato.')}};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
try {
 const raw=JSON.parse(localStorage.getItem(key)||'[]');
 if(Array.isArray(raw)&&typeof PD3_VICTUS_LOADOUTS!=='undefined'){
  const added=[],seen=[];
  for(const example of PD3_VICTUS_LOADOUTS){
   const mark=example.name==='Soma'?'pd3-victus-soma-seeded-v1':'pd3-example-'+example.id;
   if(localStorage.getItem(mark))continue;
   if(!raw.some(b=>b?.id===example.id||(typeof b?.name==='string'&&b.name.trim().toUpperCase()===example.name.toUpperCase()))){
    const copy=clean(example);if(copy)added.push(copy);
   }
   seen.push(mark);
  }
  if(added.length){localStorage.setItem(key,JSON.stringify([...raw,...added]));builds=[...builds,...added]}
  for(const mark of seen)localStorage.setItem(mark,'1');
 }
}catch{/* Do not overwrite an unreadable archive. */}
show(null);
const dialog=$('#weaponPicker'),results=$('#pickerResults'),categoriesNode=$('#pickerCategoryLabel'),categoryPicker=$('#pickerCategory');let pistolSlot='primary';
const gearChoices={armor:'Scegli armatura',tool:'Scegli gadget',deployable:'Scegli piazzabile',throwable:'Scegli lanciabile'};
const equipmentFor=(slot,name)=>PD3_EQUIPMENT[slot]?.find(x=>[x.name,...(x.aliases??[])].some(t=>t.toLowerCase()===name.trim().toLowerCase()));
const plateTypes=['Resistente','Adattiva','Impatto'];
function unpackPlates(value,count){
 const m=value.trim().match(/^(\d+)\s*[×x]\s*(Resistente|Adattiva|Impatto)$/i);
 const names=m?Array.from({length:Math.min(4,Number(m[1]))},()=>m[2]):value.split(' / ');
 return Array.from({length:count},(_,i)=>plateTypes.find(t=>t.toLowerCase()===names[i]?.trim().toLowerCase())??'');
}
function packPlates(plates){
 if(plates.length&&plates.every(p=>p&&p===plates[0]))return plates.length+' × '+plates[0];
 return plates.map(v=>v||'—').join(' / ').replace(/(?: \/ —)+$/,'').replace(/^—$/,'');
}
const legacy={barrelExtension:'Muzzle',sight:'Sight',mag:'Mag'};
const partLabels={sight:'Ottica',barrelExtension:'Volata / silenziatore',barrel:'Canna',grip:'Impugnatura',mag:'Caricatore',stock:'Calcio',verticalGrip:'Impugnatura anteriore',ammo:'Munizioni',perk1:'Specialità'};
const findModel=k=>weaponCatalog.find(x=>x.slot===k&&x.name.toLowerCase()===field(k).value.trim().toLowerCase());
function showPicker(slot){
 pistolSlot=slot;$('#pickerTitle').textContent=gearChoices[slot]??{primary:'Scegli l’arma primaria',secondary:'Scegli l’arma secondaria',overkill:'Scegli l’Overkill'}[slot];
 const categories=[...new Set(weaponCatalog.filter(x=>x.slot===slot).map(x=>x.category))];
 categoryPicker.replaceChildren(...['Tutte',...categories].map(name=>el('option',name)));
 categoryPicker.value='Tutte';categoriesNode.hidden=categories.length<2;
 filterPicker();dialog.showModal();$('#closePicker').focus();
}
categoryPicker.onchange=filterPicker;
function setWeapon(name){
 if(weaponCatalog.some(x=>x.slot===pistolSlot&&x.lockedDlc&&x.name===name)||equipmentFor(pistolSlot,name)?.lockedDlc)return;
 const input=field(pistolSlot);
 if(input.value!==name&&['primary','secondary','overkill'].includes(pistolSlot)){
  delete editorParts[pistolSlot];for(const suffix of [...Object.values(legacy),'Other']){const old=field(pistolSlot+suffix);if(old)old.value=''}
 }
 if(pistolSlot==='armor'&&input.value!==name){
  const capacity=equipmentFor('armor',name)?.plates??0;
  field('plates').value=packPlates(unpackPlates(field('plates').value,capacity));
 }
 input.value=name;input.dispatchEvent(new Event('input',{bubbles:true}));dialog.close()
}
function filterPicker(){
 results.replaceChildren();
 const options=gearChoices[pistolSlot]?[...(PD3_EQUIPMENT[pistolSlot]??[])]:weaponCatalog.filter(x=>x.slot===pistolSlot&&(categoryPicker.value==='Tutte'||categoryPicker.value===x.category));
 options.unshift({name:'',empty:true});
 for(const gear of options){
  const b=el('button');b.type='button';b.setAttribute('aria-pressed',String(field(pistolSlot).value===gear.name||(!!gear.name&&equipmentFor(pistolSlot,field(pistolSlot).value)?.name===gear.name)));
  if(gear.img){const im=el('img');im.alt='';im.src=gear.img;im.width=256;im.height=128;im.loading='lazy';b.append(im)}
  else if(!gearChoices[pistolSlot]){
   if(['primary','secondary'].includes(pistolSlot)){const ghost=el('span');ghost.className='picker-ghost '+pistolSlot+'-ghost';ghost.setAttribute('aria-hidden','true');b.append(ghost)}
   if(!gear.empty)b.append(el('small','Immagine non disponibile'));
  }
  b.append(el('span',gear.empty?'Nessuna selezione':gear.name));if(gear.plates)b.append(el('small',gear.plates+(gear.plates===1?' piastra':' piastre')));
  if(gear.lockedDlc){const badge=el('span','🔒 DLC');badge.className='picker-dlc';b.append(badge);b.disabled=true}
  else b.onclick=()=>setWeapon(gear.name);
  results.append(b)
 }
}
const partDrawings={
 sight:'M3 17h18M6 17v-3m12 3v-3M4 10a2 2 0 0 1 2-2h11l3 2v4H4zM8 8V6h7v2',
 barrelExtension:'M3 10h3V8h12l3 2v4l-3 2H6v-2H3zM9 9v6m4-6v6m4-6v6',
 barrel:'M3 9h7v2h11v3H10v2H3zM6 9v7',
 grip:'M3 6h14v4h-5l3 7-5 3-5-10H3z',
 mag:'M6 4h10v8l3 7-8 2-5-7zM9 7v6l4 5',
 stock:'M3 9h18v3h-7l-7 6H3zM6 13v3l4-3z',
 verticalGrip:'M4 5h16v3h-5v11H9V8H4z',
 ammo:'M5 19V9l3-5 3 5v10zM15 19V9l3-5 3 5v10z',
 perk1:'M12 3l8 4v10l-8 4-8-4V7zM12 8v8m-4-4h8'
};
function partVisual(group,id,asset){
 const real=asset??PD3_CATALOG.parts[id]?.img;
 if(real){const im=el('img');im.className='part-thumb';im.alt='';im.src=real;return im}
 const box=el('span');box.className='part-thumb part-symbol';box.setAttribute('aria-hidden','true');
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',partDrawings[group]??partDrawings.perk1);svg.append(path);box.append(svg);return box;
}
const partName=id=>PD3_CATALOG.parts[id]?.it??PD3_CATALOG.parts[id]?.displayName;
function specialtyBadge(id){
 const p=PD3_CATALOG.parts[id], row=el('span');row.className='specialty-badge';
 row.append(partVisual('perk1',id),el('span',partName(id)??'Specialità'));
 if(p?.perkType)row.title=p.perkType==='equipped'?'Attiva con arma in mano':p.perkType==='persistent'?'Persistente':'Specialità OVERKILL';
 return row;
}

function openPart(title,group,ids,picked,choose,vendor=[]){
 $('#pickerTitle').textContent=title;categoriesNode.hidden=true;results.replaceChildren();
 for(const [id,label] of [['','Di serie'],...ids.map(id=>[id,partName(id)])]){
  const b=el('button');b.type='button';b.className='part-option';b.append(partVisual(group,id),el('span',label));if(vendor.includes(id))b.append(el('small','Venditore'));if(id&&PD3_CATALOG.parts[id]?.perkType){const k=PD3_CATALOG.parts[id].perkType;b.append(el('small',k==='equipped'?'Con arma in mano':k==='persistent'?'Persistente':'OVERKILL'));}b.setAttribute('aria-pressed',String(id===picked));b.onclick=()=>{choose(id);dialog.close()};results.append(b)
 }
 dialog.showModal();$('#closePicker').focus();
}
$('#closePicker').onclick=()=>dialog.close();
function addGearChoice(k,title){
 const input=field(k),label=input.closest('label'),btn=el('button');btn.type='button';btn.className='gear-choice';btn.onclick=()=>showPicker(k);
 const name=el('strong'),im=el('img');im.alt='';im.className='equip-thumb';im.hidden=true;btn.append(im,el('small',title),name,el('span','›'));label.hidden=true;label.after(btn);
 const paint=()=>{const g=equipmentFor(k,input.value)??weaponCatalog.find(e=>e.slot===k&&e.name===input.value);name.textContent=g?.name||input.value||'Scegli';btn.setAttribute('aria-label',title+': '+name.textContent);im.hidden=!g?.img;if(g?.img)im.src=g.img;btn.classList.toggle('equip-has-img',!!g?.img)};
 input.addEventListener('input',paint);new MutationObserver(paint).observe($('#list'),{childList:true});paint();
}
for(const [k,t] of Object.entries({armor:'Armatura',overkill:'Overkill',tool:'Gadget',deployable:'Piazzabile',throwable:'Lanciabile'}))addGearChoice(k,t);
{
 const input=field('overkill'), info=el('div');
 info.className='overkill-perks';input.closest('label').nextElementSibling.after(info);
 const paint=()=>{
  const w=findModel('overkill'),groups=Object.entries(w?.choices??{}).filter(([g,ids])=>ids.length&&(g==='ammo'||g.startsWith('perk')));
  info.replaceChildren();info.hidden=!groups.length; if(!groups.length)return;
  info.append(el('h4','Specialità OVERKILL'),el('small','Icone illustrative Crew Archive'));
  for(const [group,ids] of groups){
   const picks=editorParts.overkill??{},saved=ids.includes(picks[group])?picks[group]:'';
   const title=group==='ammo'?'Munizioni':'Specialità · Slot '+group.slice(4);
   const row=el('button');row.type='button';row.className='gear-choice with-part-icon';
   row.append(partVisual(group,saved),el('small',title),el('strong',partName(saved)??'Di serie'),el('span','›'));
   row.onclick=()=>openPart(title,group,ids,saved,value=>{const next={...editorParts.overkill};if(value)next[group]=value;else delete next[group];editorParts.overkill=next;dirty=true;paint()});
   info.append(row);
  }
 };
 input.addEventListener('input',paint);new MutationObserver(paint).observe($('#list'),{childList:true});paint();
}

for(const title of ['Protezione','Equipaggiamento']){
 const card=[...$('#gear').children].find(x=>x.querySelector('h3').textContent===title);
 const details=card.querySelector('details'), group=details.querySelector('.fields');details.replaceWith(group);
}
const plateField=field('plates'),plateLabel=plateField.closest('label'),platePanel=el('div');plateLabel.hidden=true;platePanel.className='plate-panel';
plateLabel.after(platePanel);
function drawPlates(){
 const armor=equipmentFor('armor',field('armor').value);platePanel.replaceChildren(el('h4','Piastre'));
 if(!armor){platePanel.append(el('small','Scegli prima un’armatura.'));return}
 const loaded=unpackPlates(plateField.value,armor.plates);
 const glyphs={Resistente:'⬟',Adattiva:'⏫',Impatto:'✷'};
 if(plateField.value&&!loaded.some(Boolean))platePanel.append(el('small','Configurazione salvata: '+plateField.value));
 for(let i=0;i<loaded.length;i++){
  const b=el('button');b.type='button';b.className='gear-choice';b.append(el('small','Piastra '+(i+1)),el('strong',loaded[i]||'Scegli'),el('span','›'));platePanel.append(b);
  b.onclick=()=>{
   $('#pickerTitle').textContent='Piastra '+(i+1);categoriesNode.hidden=true;results.replaceChildren();
   for(const t of [...plateTypes,'']){
    const item=el('button');item.type='button';item.setAttribute('aria-pressed',String(t===loaded[i]));const graphic=el('span',glyphs[t]??'–');graphic.className='plate-symbol';graphic.setAttribute('aria-hidden','true');
    item.append(graphic,el('span',t?'Piastra '+(t==='Impatto'?'da impatto':t.toLowerCase()):'Nessuna selezione'));
    item.onclick=()=>{loaded[i]=t;plateField.value=packPlates(loaded);dirty=true;dialog.close();drawPlates()};results.append(item);
   }
   dialog.showModal();$('#closePicker').focus()
  };
 }
}
field('armor').addEventListener('input',drawPlates);new MutationObserver(drawPlates).observe($('#list'),{childList:true});drawPlates();
field('role').closest('label').hidden=true;
function installMods(k,details,fieldsBlock){
 const controls=el('div');controls.className='mod-controls';const stats=el('div');stats.className='inline-weapon-stats';stats.setAttribute('aria-live','polite');details.append(controls,stats);
 const parts=typeof PD3_CATALOG==='object'?PD3_CATALOG.parts:{};
 const labelMap={damage:'Danno',rpm:'Cadenza',mag:'Caricatore',reserve:'Munizioni max',recoilBar:'Rinculo',stabilityBar:'Stabilità',accuracyBar:'Precisione',handlingBar:'Maneggiamento',reload:'Ricarica',emptyReload:'Ricarica a vuoto',zoom:'Ingrandimento'};
 const formats={rpm:'/min',reload:' s',emptyReload:' s',zoom:'×'};const fmt=x=>new Intl.NumberFormat('it-IT',{maximumFractionDigits:2}).format(x);
 function drawStats(w,picks){
  stats.replaceChildren(); if(!w)return;
  const base=w.stats??{},now=PD3_LOADOUT_STATS.calculate(base,picks).out;
  const verified=PD3_CATALOG.verifiedSetups?.[w.name];
  if(verified&&Object.keys(verified.parts).length===Object.keys(picks).length&&Object.entries(verified.parts).every(([k,id])=>picks[k]===id)){
   Object.assign(now,verified.stats);
   stats.append(el('small','Valori di questa configurazione verificati nel gioco.'));
  }
  stats.append(el('h4','Statistiche'));
  for(const [key,label] of Object.entries(labelMap)){
   const known=Number.isFinite(now[key]);const row=el('div');row.className='inline-stat';row.append(el('small',label));
   if(key.endsWith('Bar')&&known){const bar=el('progress');bar.max=100;bar.value=now[key];bar.setAttribute('aria-label',label);row.append(bar)}
   if(key.endsWith('Bar')&&!known){const rail=el('span');rail.className='unknown-bar';rail.setAttribute('aria-hidden','true');row.append(rail)}
   const value=el('strong',known?fmt(now[key])+(formats[key]??''):'—');if(!known)value.title='Valore non verificato';row.append(value);
   if(known&&Number.isFinite(base[key])&&Math.abs(now[key]-base[key])>.001){const d=now[key]-base[key];row.append(el('em',(d>0?'+':'')+fmt(d)+(formats[key]??'')))}
   stats.append(row);
  }
  if(Object.keys(labelMap).some(key=>!Number.isFinite(now[key])))stats.append(el('small','— Valore non verificato'));
 }
 function draw(){
  controls.replaceChildren();const w=findModel(k),picks={...editorParts[k]};
  const available=Object.entries(w?.choices??{});
  fieldsBlock.hidden=true;
  if(!w&&field(k).value)controls.append(el('small','Modello salvato fuori catalogo. Puoi conservarlo o scegliere un modello del gioco.'));
  if(!w&&!field(k).value){fieldsBlock.hidden=true;controls.append(el('small','Scegli prima un’arma.'))}
  if(w?.iconic){
   controls.append(el('h4','Configurazione originale'));
   const original=[['sight',w.stats?.sight],['perk1',partName(w.fixedPerk)??w.stats?.specialty]].filter(([,v])=>v);
   for(const [group,label] of original){
    const asset=group==='sight'?(w.name==='Demone'?'./gear/optics/viewpoint_optic.webp':w.name==='Promessa di libertà'?'./gear/optics/slate_rds.webp':null):null;
    const row=el('div');row.className='gear-choice preset-part';row.append(partVisual(group,group==='perk1'?w.fixedPerk:'',asset),el('small',partLabels[group]),el('strong',label),el('span','🔒'));controls.append(row);
   }
   controls.append(el('small',original.length?'Altri componenti del preset non ancora verificati.':'Componenti originali non ancora verificati.'));
   drawStats(w,{});return;
  }
  if(w&&!available.length)controls.append(el('small','Accessori compatibili non ancora verificati.'));
  if(w)for(const [group,ids] of available){
   const old=legacy[group]?field(k+legacy[group]):null;
   const saved=picks[group]||ids.find(id=>parts[id]?.displayName.toLowerCase()===old?.value.trim().toLowerCase());
   if(saved&&ids.includes(saved))picks[group]=saved;else delete picks[group];
   const title=partLabels[group]??group, button=el('button');button.type='button';button.className='gear-choice';
   button.classList.add('with-part-icon');button.append(partVisual(group,picks[group]??''),el('small',title),el('strong',partName(picks[group])??(old?.value?old.value+' (salvato)':'Di serie')),el('span','›'));
   button.onclick=()=>{
    const menu=PD3_CATALOG.verifiedPartMenus?.[w.name]?.[group]??ids;
    const visible=[...new Set([...menu,...(picks[group]?[picks[group]]:[])])];
    openPart(title,group,visible,picks[group]??(old?.value?'__legacy':''),value=>{
     if(value)picks[group]=value;else delete picks[group];if(old)old.value=parts[value]?.displayName??'';
     editorParts[k]={...picks};dirty=true;draw();
    },PD3_CATALOG.verifiedVendorParts?.[w.name]??[]);
   };
   controls.append(button);
  }
  if(w&&field(k+'Other')?.value)controls.append(el('small','Note accessori salvate: '+field(k+'Other').value));
  drawStats(w,picks);
 }
 field(k).addEventListener('input',draw);new MutationObserver(draw).observe($('#list'),{childList:true});draw();
}
for(const k of ['primary','secondary']){
const box=field(k).closest('section'), panel=el('div');panel.className='weapon';box.classList.add('gun-card');
const fieldsBlock=box.querySelector('.fields'),modelLabel=field(k).closest('label');modelLabel.hidden=true;
const details=el('details'),summary=el('summary','Modifiche');details.append(summary,fieldsBlock);box.append(details);
const chooseGun=el('button','Scegli arma');chooseGun.type='button';chooseGun.className='weapon-select';chooseGun.setAttribute('aria-label',k==='primary'?'Scegli arma primaria':'Scegli arma secondaria');chooseGun.onclick=()=>showPicker(k);
panel.onclick=()=>showPicker(k);panel.style.cursor='pointer';
const placeholder=el('span');placeholder.className='weapon-ghost '+k+'-ghost';placeholder.setAttribute('aria-hidden','true');panel.append(placeholder);
const img=el('img');img.className='gear-render';img.alt='';img.hidden=true;panel.prepend(img);
const title=el('span',k==='primary'?'ARMA PRIMARIA':'ARMA SECONDARIA');panel.append(title);box.insertBefore(panel,details);box.insertBefore(chooseGun,details);installMods(k,details,fieldsBlock);
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const paint=()=>{
const value=field(k).value;
title.textContent=value||(k==='primary'?'ARMA PRIMARIA':'ARMA SECONDARIA');
chooseGun.textContent=value?'Cambia arma':'Scegli arma';
const asset=weaponCatalog.find(x=>x.slot===k&&norm(x.name)===norm(value))??(typeof PD3_GEAR==='undefined'?null:PD3_GEAR.find(x=>x.slot===k&&norm(x.name)===norm(value)));
if(!asset?.img){placeholder.hidden=false;img.hidden=true;delete img.dataset.icon;img.removeAttribute('src');return;}
placeholder.hidden=true;
if(img.dataset.icon!==asset.img){
 img.hidden=true;img.dataset.icon=asset.img;
 img.onload=()=>{img.hidden=false};
 img.onerror=()=>{img.hidden=true;placeholder.hidden=false};
 img.src=asset.img;
}
};
field(k).addEventListener('input',paint);form.addEventListener('change',paint);new MutationObserver(paint).observe($('#list'),{childList:true});paint();
}

if(matchMedia('(min-width:900px)').matches&&builds.length&&!id)show(builds[0],3);
}
if (document.querySelector("#maps")) {
const maps={
 'Gold & Sharke':{source:'https://steamcommunity.com/sharedfiles/filedetails/?id=3057096910',floors:{'Piano terra':[['Atrio e casse','Zona','Riferimento per orientarsi: le casse si affacciano sull’atrio.'],['Human Resources','Obiettivo','Il PC indica quale ufficio ospita la tessera rossa.'],['Uffici direttivi','Spawn variabile','La tessera rossa è nell’ufficio indicato dal PC di HR, non sempre nello stesso.'],['Cancello dorato','Obiettivo','Usa la tessera rossa sul lettore del gioco.']], 'Piano superiore':[['Server Room','Obiettivo','PC di decrittazione dei codici del caveau.'],['Ufficio IT','Obiettivo','PC di autorizzazione richiesto dal gioco durante la decrittazione.'],['Caveau','Bottino','Controlla il caveau per le borse e gli obiettivi della missione.']], 'Garage e servizi':[['Sala pausa','Spawn variabile','Possibile telefono QR; controlla anche gli altri spawn della partita.'],['Garage','Zona','Zona sotterranea: posizione della consegna variabile a seconda del colpo.']]}},
 'Prendi l’arte (Under the Surphaze)':{source:'https://www.reddit.com/r/paydaytheheist/comments/183lqak/',floors:{'Gallerie':[['Sale espositive','Bottino','Cerca i quadri richiesti dal gioco e annota in quale sala li trovi.'],['Esposizione Uma Ladette','Obiettivo','Verifica l’opera autentica: la posizione non è garantita.']], 'Zone di servizio':[['Uffici','Obiettivo','Consulta il PC con gli indizi sugli obiettivi del museo.'],['Zona di consegna','Zona','Segui l’indicatore in gioco per il punto attivo in questa partita.']]}}
};
let mission=Object.keys(maps)[0],floor=Object.keys(maps[mission].floors)[0],filter='Tutti';
const missionDeck=$('#missionDeck'),floors=$('#mapFloors'),filters=$('#mapFilters');
function chip(label,active,onClick){
 const b=el('button',label);b.type='button';b.setAttribute('aria-pressed',String(active));b.onclick=onClick;return b;
}
function strip(name){return name.replace(' (Under the Surphaze)','')}
function drawMap(focus){
 missionDeck.replaceChildren(...Object.keys(maps).map(m=>chip(strip(m),m===mission,()=>{mission=m;floor=Object.keys(maps[m].floors)[0];filter='Tutti';drawMap('missionDeck')})));
 floors.replaceChildren(...Object.keys(maps[mission].floors).map(f=>chip(f,f===floor,()=>{floor=f;drawMap('mapFloors')})));
 filters.replaceChildren(...['Tutti','Obiettivo','Bottino','Spawn variabile','Zona'].map(k=>chip(({Obiettivo:'Obiettivi','Spawn variabile':'Spawn variabili',Zona:'Zone'})[k]??k,k===filter,()=>{filter=k;drawMap('mapFilters')})));
 $('#mapTitle').textContent=floor;$('#source').href=maps[mission].source;
 const labels={Obiettivo:'◆',Bottino:'▣','Spawn variabile':'?',Zona:'⊙'};
 const r=$('#rooms');r.replaceChildren();
 for(const [title,type,info] of maps[mission].floors[floor]){
  if(filter!=='Tutti'&&filter!==type)continue;
  const row=el('article');row.className='poi';const head=el('div');
  const sign=el('span',labels[type]);sign.className='poi-icon';sign.dataset.type=type;sign.setAttribute('aria-hidden','true');
  const titleBlock=el('div');titleBlock.append(el('small',type),el('h3',title));head.append(sign,titleBlock);row.append(head,el('p',info));r.append(row);
 }
 if(!r.children.length)r.append(el('p','Nessun punto di questo tipo nella zona.'));
 if(focus)document.getElementById(focus).querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
}
drawMap();

}
if (document.querySelector("#keys")) {
const digits=new Set(),tried=new Set();const perm=(nums)=>{const out=[];function walk(s){if(s.length===4){if(nums.every(d=>s.includes(d)))out.push(s);return}for(const d of nums)walk(s+d)}if(nums.length&&nums.length<=4)walk('');return out};
let applied=null;
function dial(){
 const selected=[...digits].sort(), signature=selected.join('');
 const strip=$('#keypadDigits');if(strip){[...strip.children].forEach((bar,i)=>bar.classList.toggle('filled',i<selected.length));}
 const selectedCount=$('#keypadSelectionCount');if(selectedCount)selectedCount.textContent=selected.length+'/4';
 for(const b of $('#dial').children){if(/^\d$/.test(b.textContent))b.setAttribute('aria-pressed',String(digits.has(b.textContent)));if(b.textContent==='✓')b.disabled=!selected.length}
 const confirmed=applied===signature;
 const display=confirmed?perm(selected):[];
 $('#keypadResults').hidden=!display.length;
 const count=()=>{
  const label=$('#codeCount');label.hidden=!confirmed;
  label.textContent=confirmed?display.length+' candidati · '+display.filter(c=>tried.has(c)).length+' provati':'';
 };
 count();
 $('#codes').replaceChildren(...display.map(c=>{
  const b=el('button',c);
  const paint=()=>{b.classList.toggle('bad',tried.has(c));b.setAttribute('aria-pressed',String(tried.has(c)))};
  paint();
  b.onclick=()=>{tried.has(c)?tried.delete(c):tried.add(c);paint();count()};
  return b
 }));
}
for(const d of '123456789C0✓'){
 const b=el('button',d);
 if(d==='C'){b.setAttribute('aria-label','Azzera');b.className='key-reset';}
 if(d==='✓'){b.className='primary';b.setAttribute('aria-label','Mostra codici')}
 b.onclick=()=>{
  if(d==='C'){digits.clear();tried.clear();applied=null}
  else if(d==='✓'){if(!digits.size)return;applied=[...digits].sort().join('')}
  else if(digits.has(d)){digits.delete(d);tried.clear();applied=null}
  else if(digits.size<4){digits.add(d);tried.clear();applied=null}
  else{return}
  dial()
 };
 $('#dial').append(b)
}
dial();

}
