(() => {
'use strict';
const D=PD3_SKILLS_V3,S=PD3_V3_STORE,$=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x};
const button=(text,fn,cls)=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b};
const icon=(s)=>{const i=el('img');i.src=s.icon;i.alt='';i.loading='lazy';return i};
const categories=['Tutte','Astuzia','Potenza di fuoco','Logistica','Arsenale','Sopravvivenza'];
const categoryDisplay={'Tutte':'Tutto','Astuzia':'Astuzia','Potenza di fuoco':'Fuoco','Logistica':'Logistica','Arsenale':'Arsenale','Sopravvivenza':'Sopravv.'};
let builds=[], state={id:'',role:'professional',paid:new Set(),budget:50,category:'Tutte',detail:null,dirty:false,legacy:false,original:null},toast;
const say=t=>{let s=$('status');s.textContent=t;s.hidden=false;clearTimeout(toast);toast=setTimeout(()=>s.hidden=true,4200)};
const used=()=>S.cost(state.role,state.paid), effective=()=>S.effective(state.role,state.paid), free=()=>S.free(state.role), left=()=>state.budget-used();
const initial=b=>JSON.stringify([b.skills,b.role,b.budget,b.skillsVersion]);
function requirement(s){const r=s.requirement;return r==='D'?'High-Tech Crimebond':r[0]==='I'?'Infamia '+r.slice(1):r.startsWith('C:')?'Sfida (EN): '+r.slice(2):'Nessuno'}
function showDetails(s,area){
 const div=el('div',undefined,'dialog-content');
 const h=el('div',undefined,'detail-header'),t=el('div');
 t.append(el('h3',s.label),el('small',s.name!==s.label?s.name+' · '+s.category:s.category));
 h.append(icon(s),t);div.append(h);
 const price=el('div',free().has(s.id)?'COSTO 0 · GRATIS CON IL RUOLO':'COSTO '+s.cost+' PT',free().has(s.id)?'gold':'green');
 div.append(price,el('p',s.effect));if(s.tags.length){const tags=el('div',undefined,'tags');for(const x of s.tags)tags.append(el('span',x));div.append(tags)}
 div.append(el('h4','REQUISITO'),el('p',requirement(s)));
 if(area==='dialog'){const action=button(free().has(s.id)?'INCLUSA NEL RUOLO':effective().has(s.id)?'RIMUOVI':'EQUIPAGGIA',()=>{toggle(s);showDetails(s,'dialog')},'save');action.disabled=free().has(s.id)||(!effective().has(s.id)&&s.cost>left());div.append(action)}
 $(area==='dialog'?'dialogBody':'skillDetails').replaceChildren(div);
}
function showRole(r,area='roleDetails'){
 const div=el('div'), h=el('div',undefined,'detail-header'),t=el('div');
 t.append(el('h3',r.label),el('small',r.name+(r.dlc?' · CRIMEBOND':' · RUOLO')));
 h.append(icon(r),t);div.append(h,el('p',r.effect),el('h4','ABILITÀ GRATUITE','gold'));
 const list=el('div',undefined,'free-list');for(const id of r.free){const s=S.byId.get(id),line=el('div',undefined,'mini');line.append(icon(s),el('span',s.label));list.append(line)}div.append(list);
 $(area).replaceChildren(div);
}
function pickRole(id){
 if(id===state.role)return;
 if(!S.roles.has(id))return;
 state.role=id;
 for(const f of free())state.paid.delete(f);
 state.dirty=true;render();
}
function toggle(s){
 if(free().has(s.id)){say('Questa abilità è inclusa gratuitamente nel ruolo.');return}
 if(state.paid.has(s.id))state.paid.delete(s.id);
 else{if(s.cost>left()){say('Punti insufficienti: '+left()+' disponibili.');return}state.paid.add(s.id)}
 state.dirty=true;state.detail=s.id;
 render();
}
function roleButtons(){
 const roleRows=$('roles');roleRows.replaceChildren();
 for(const r of D.roles){
  const b=button(undefined,()=>pickRole(r.id),'role');
  const name=el('div');name.append(el('b',r.label));if(r.dlc)name.append(el('small','CRIMEBOND'));
  b.append(icon(r),name);b.setAttribute('aria-pressed',String(r.id===state.role));b.setAttribute('aria-label',r.label+(r.dlc?' (Crimebond)':''));
  b.title=r.effect;roleRows.append(b);
 }
 const r=S.roles.get(state.role);$('activeRole').replaceChildren(icon(r),el('strong',r.label.toUpperCase()),el('small',r.free.length+' abilità gratuite'));
 showRole(r);
}
function categoryButtons(){
 const selected=effective(),f=free(),target=$('categories');target.replaceChildren();
 for(const c of categories){
  const entries=D.skills.filter(s=>selected.has(s.id)&&(c==='Tutte'||s.category===c));
  const pts=entries.reduce((n,s)=>n+(f.has(s.id)?0:s.cost),0);
  const b=button(categoryDisplay[c],()=>{state.category=c;renderList();categoryButtons()},'');
  b.setAttribute('aria-pressed',String(c===state.category));
  b.setAttribute('aria-label',c+' '+pts+' punti');b.append(el('small',pts+' pt'));
  target.append(b);
 }
}
function renderList(){
 const dest=$('skills'),q=S.normal($('search').value),sel=$('equipped').value,req=$('requirement').value,sort=$('sort').value;
 const set=effective(),f=free();
 const list=D.skills.filter(s=>(state.category==='Tutte'||state.category===s.category)&&(!q||S.normal([s.label,s.name,s.category,s.tags.join(' '),s.effect].join(' ')).includes(q))&&(sel==='all'||(sel==='yes')===set.has(s.id))&&(req==='all'||(req==='base'?s.requirement!=='D':s.requirement?.startsWith(req))));
 list.sort((a,b)=>sort==='cost'?a.cost-b.cost||a.label.localeCompare(b.label,'it'):sort==='costDesc'?b.cost-a.cost||a.label.localeCompare(b.label,'it'):a.label.localeCompare(b.label,'it'));
 $('resultCount').textContent=list.length+' / '+D.skills.length+' abilità';
 const frag=document.createDocumentFragment();
 for(const s of list){
  const on=set.has(s.id),gratis=f.has(s.id),card=el('article',undefined,'skill-card'+(on?' selected':'')+(gratis?' free':''));
  const b=button(undefined,()=>toggle(s),'skill-toggle'),tx=el('div',undefined,'skill-text');
  tx.append(el('strong',s.label));if(s.label!==s.name)tx.append(el('small',s.name,'english'));tx.append(el('small',s.category.toUpperCase()));
  if(s.tags.length){const tags=el('div',undefined,'tags');for(const x of s.tags)tags.append(el('span',x));tx.append(tags)}
  if(s.requirement==='D'){const d=el('small','CRIMEBOND','gold');tx.append(d)}
  b.append(icon(s),tx);b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(gratis?'Gratis: ':on?'Rimuovi ':'Equipaggia ')+s.label+', '+(gratis?0:s.cost)+' punti');
  const inf=el('div',undefined,'skill-info'),badge=el('span',gratis?'GRATIS':String(s.cost),'cost-badge');
  const info=button('ⓘ',()=>{state.detail=s.id;showDetails(s,'sidebar');$('dialogTitle').textContent=s.label;showDetails(s,'dialog');$('detailDialog').showModal()});
  info.setAttribute('aria-label','Dettagli '+s.label);inf.append(badge,info);
  card.append(b,inf);
  card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){state.detail=s.id;showDetails(s,'sidebar')}});
  b.addEventListener('focus',()=>{state.detail=s.id;showDetails(s,'sidebar')});
  frag.append(card);
 }
 if(!list.length)frag.append(el('p','Nessuna abilità corrisponde ai filtri.','empty'));
 dest.replaceChildren(frag);
}
function summaryContent(){
 const scope=el('div'),set=effective(),f=free(),r=S.roles.get(state.role);scope.append(el('h3','RIEPILOGO BUILD','green'));
 const rows=[['Ruolo',r.label],['Abilità equipaggiate',String(set.size)],['Abilità gratuite',String(f.size)],['Punti spesi',used()+' / '+state.budget],['Disponibili',String(left())]];
 const inf=[...set].filter(i=>!f.has(i)).map(i=>S.byId.get(i).requirement).filter(v=>v.startsWith('I')).map(v=>Number(v.slice(1)));
 rows.push(['Infamia richiesta (skill)',String(Math.max(1,...inf))]);
 for(const [a,b] of rows){const d=el('div',undefined,'summary-line');d.append(el('span',a),el('strong',b));scope.append(d)}
 const meter=el('div',undefined,'meter'),bar=el('i');bar.style.width=Math.min(100,100*used()/Math.max(1,state.budget))+'%';meter.append(bar);scope.append(meter);
 for(const c of categories.slice(1)){const list=[...set].map(i=>S.byId.get(i)).filter(s=>s.category===c);if(!list.length)continue;const d=el('div',undefined,'summary-line');d.append(el('span',c),el('strong',list.reduce((n,s)=>n+(f.has(s.id)?0:s.cost),0)+' pt'));scope.append(d)}
 const detail=el('details');detail.append(el('summary','Abilità equipaggiate (lista alfabetica)'));
 const ul=el('ul',undefined,'summary-list');for(const s of [...set].map(i=>S.byId.get(i)).sort((a,b)=>a.label.localeCompare(b.label,'it'))){ul.append(el('li',s.label+' · '+(f.has(s.id)?'Gratis':s.cost+' pt')))}detail.append(ul);scope.append(detail);
 const requirements=el('details');requirements.append(el('summary','Requisiti di sblocco'));
 const reqList=el('ul',undefined,'summary-list');
 for(const s of [...set].map(i=>S.byId.get(i)).filter(s=>!f.has(s.id)))reqList.append(el('li',s.label+': '+requirement(s)));
 if(r.dlc)reqList.prepend(el('li','Ruolo: High-Tech Crimebond'));
 requirements.append(reqList);scope.append(requirements);
 return scope;
}
function render(){
 const points=used()+'/'+state.budget;$('points').textContent=points;$('pointsMobile').textContent=points;$('remainingMobile').textContent=left()+' liberi';
 $('points').classList.toggle('warn',left()<0);$('pointsMobile').classList.toggle('warn',left()<0);
 $('saveDesktop').disabled=$('saveMobile').disabled=!state.id||!state.dirty||left()<0;
 roleButtons();categoryButtons();renderList();$('summary').replaceChildren(summaryContent());
 if(state.detail&&S.byId.has(state.detail))showDetails(S.byId.get(state.detail),'sidebar');
 const notice=$('legacyNotice');notice.hidden=!state.legacy&&!globalThis.PD3_MIGRATION_ERROR;
 notice.textContent=globalThis.PD3_MIGRATION_ERROR?'Archivio da controllare: '+PD3_MIGRATION_ERROR:'Questo loadout contiene abilità del vecchio sistema. Puoi creare una nuova configurazione senza perdere il backup precedente.';
}
function load(id){
 const b=builds.find(x=>x.id===id);const d=S.decode(b);
 Object.assign(state,d,{id:id||'',dirty:false,detail:null,original:b?initial(b):null});
 $('budget').value=state.budget;$('equipped').value='all';state.category='Tutte';$('search').value='';
 $('skillDetails').replaceChildren(el('h3','DETTAGLI ABILITÀ'),el('p','Tocca una scheda per equipaggiarla; usa ⓘ per leggere l’effetto.'));
 render();
}
function loadAll(){
 try{builds=S.orderBuilds(S.read(localStorage).filter(b=>b&&typeof b.id==='string'&&typeof b.name==='string'))}catch(e){say(e.message);builds=[]}
 $('loadout').replaceChildren();if(!builds.length)$('loadout').append(el('option','Nessun loadout salvato'));
 for(const b of builds){const o=el('option',b.name);o.value=b.id;$('loadout').append(o)}
 const param=new URLSearchParams(location.search).get('loadout');let id=builds.some(x=>x.id===param)?param:builds[0]?.id;
 if(id)$('loadout').value=id;load(id);
}
function save(){
 if(!state.id||left()<0||!state.dirty)return;
 try{const b=S.save(localStorage,state.id,state.original,state.role,state.paid,state.budget);state.original=initial(b);state.dirty=false;state.legacy=false;builds=S.read(localStorage);render();say('Salvato in '+b.name+' · '+used()+'/'+state.budget)}catch(e){say(e.message)}
}
$('loadout').onchange=()=>{if(state.dirty&&!confirm('Cambiare loadout senza salvare?')){$('loadout').value=state.id;return}load($('loadout').value)};
$('budget').onchange=()=>{state.budget=S.cap($('budget').value);$('budget').value=state.budget;state.dirty=true;render()};
for(const id of ['search','sort','equipped','requirement'])$(id).addEventListener(id==='search'?'input':'change',renderList);
$('clearFilters').onclick=()=>{state.category='Tutte';$('search').value='';$('sort').value='name';$('equipped').value='all';$('requirement').value='all';categoryButtons();renderList()};
$('reset').onclick=()=>{if(state.paid.size&&confirm('Rimuovere tutte le abilità a pagamento in questa bozza?')){state.paid.clear();state.dirty=true;render()}};
$('showSummary').onclick=()=>{$('dialogTitle').textContent='Riepilogo build';$('dialogBody').replaceChildren(summaryContent());$('detailDialog').showModal()};
$('closeDialog').onclick=()=>$('detailDialog').close();
$('saveDesktop').onclick=$('saveMobile').onclick=save;
window.addEventListener('beforeunload',e=>{if(state.dirty){e.preventDefault();e.returnValue=''}});
loadAll();
})();
