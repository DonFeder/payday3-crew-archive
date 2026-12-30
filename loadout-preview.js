'use strict';
const {entries,parts,curves}=PD3_CATALOG;
const $=s=>document.querySelector(s), el=(tag,t)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e};
const slots={primary:'Primaria',secondary:'Secondaria',overkill:'Overkill'};
const partSlots={perk2:'Specialità · Slot 2',perk3:'Specialità · Slot 3',sight:'Ottica',barrelExtension:'Volata / silenziatore',barrel:'Canna',grip:'Impugnatura',mag:'Caricatore',stock:'Calcio',verticalGrip:'Impugnatura anteriore',ammo:'Munizioni',perk1:'Specialità'};
const modLabels={OverallRecoil:'Rinculo complessivo',HorizontalRecoil:'Rinculo orizzontale',VerticalRecoil:'Rinculo verticale',OverallGunkick:'Contraccolpo',InitialRecoil:'Rinculo iniziale',DamageDistance:'Portata del danno',OverallSpread:'Dispersione',OverallSwapSpeed:'Velocità di estrazione',TargetingTransitionTime:'Transizione in mira',OverallReloadPlayRate:'Velocità di ricarica'};
const state={slot:'primary',active:entries.find(x=>x.name==='CAR-4'),choices:{}};
const fmt=(x,d=2)=>new Intl.NumberFormat('it-IT',{maximumFractionDigits:d}).format(x);
const norm=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
const {calculate}=PD3_LOADOUT_STATS;
function choose(entry){
 state.active=entry;state.choices={};renderGrid();renderWeapon();
 if(matchMedia('(max-width:680px)').matches)document.querySelector('.weapon-detail').scrollIntoView({behavior:'smooth',block:'start'});
}
function setSlot(slot){
 state.slot=slot;state.active=entries.find(x=>x.slot===slot&&!x.lockedDlc)??entries.find(x=>x.slot===slot);state.choices={};
 for(const b of $('#slot-tabs').children)b.setAttribute('aria-pressed',String(b.dataset.slot===slot));
 $('#filter').value='';const c=$('#category');c.replaceChildren();
 const categories=[...new Set(entries.filter(x=>x.slot===slot).map(x=>x.category))];
 for(const label of ['Tutte',...categories]){const o=el('option',label);c.append(o)}
 renderGrid();renderWeapon();
}
function renderGrid(){
 const q=norm($('#filter').value.trim()),c=$('#category').value;
 const list=entries.filter(w=>w.slot===state.slot&&(c==='Tutte'||w.category===c)&&norm(w.name).includes(q)); const grid=$('#catalog');
 $('#catalog-count').textContent=list.length+' voci';grid.replaceChildren();
 for(const w of list){
  const b=el('button');b.type='button';b.className='tile';b.setAttribute('aria-pressed',String(w===state.active));
  if(w.img){const im=el('img');im.src=w.img;im.alt='';im.loading='lazy';b.append(im)}else{const t=el('span','Nessuna immagine');t.className='empty';b.append(t)}
  b.append(el('strong',w.name));if(w.iconic)b.append(el('small','Iconica'));
  if(w.lockedDlc){const badge=el('span','🔒 DLC');badge.className='gold';b.append(badge)}
  b.onclick=()=>choose(w);grid.append(b);
 }
}
function renderStats(){
 const {active:a,choices:c}=state;
 const target=$('#stats');target.replaceChildren();$('#part-effects').replaceChildren();
 if(!a.stats){target.append(el('small','Statistiche non ancora verificate.'));$('#data-source').textContent='';return}
 const {out,mods}=calculate(a.stats,c);
 const comparable={...a.stats,firstDropMetres:Number.isFinite(a.stats.firstDropCm)?a.stats.firstDropCm/100:undefined};
 const keys={damage:['Danno iniziale',''],firstDropMetres:['Portata del danno iniziale',' m'],rpm:['Cadenza',' colpi/min'],mag:['Caricatore',''],reserve:['Munizioni max.',''],reload:['Ricarica',' s'],emptyReload:['Ricarica a vuoto',' s'],zoom:['Ingrandimento','×'],recoilBar:['Rinculo',''],stabilityBar:['Stabilità',''],accuracyBar:['Precisione',''],handlingBar:['Maneggiamento','']};
 for(const [k,[label,suffix]] of Object.entries(keys)){
  if(typeof out[k]!=='number')continue;
  const tile=el('div');tile.className='stat';
  tile.append(el('small',label));
  if(k.endsWith('Bar')){
   tile.classList.add('stat-bar');
   const bar=el('progress');bar.max=100;bar.value=out[k];bar.setAttribute('aria-label',label);
   tile.append(bar);
  }
  tile.append(el('strong',fmt(out[k])+suffix));
  if(Number.isFinite(comparable[k])&&Math.abs(out[k]-comparable[k])>0.001){
   const delta=out[k]-comparable[k];const note=el('em',(delta>0?'+':'')+fmt(delta)+suffix);note.className='delta';tile.append(note);
  }
  target.append(tile);
 }
 $('#data-source').textContent=a.statsSource==='Victus'?'Valori osservati nel menu sul Victus.':'Fonte: Weapon Bench. Variazioni calcolate dove la fonte documenta l’effetto.';
 const m=Object.entries(mods).filter(([,v])=>v!==0);
 if(m.length){
  const title=el('p','Modificatori interni degli accessori (non percentuali)');title.className='notes';
  const list=el('ul');list.className='effects-list';
  for(const [k,v] of m)list.append(el('li',(modLabels[k]??k)+': '+(v>0?'+':'')+fmt(v)));
  $('#part-effects').append(title,list);
 }
}
function renderWeapon(){
 const w=state.active;$('#name').textContent=w.name;
 $('#type').textContent=(w.iconic?'Iconica · ':'')+w.category;
 const locked=$('#lock');locked.hidden=!w.lockedDlc;locked.textContent='🔒 DLC non posseduto';
 const img=$('#gear-image');img.hidden=!w.img;if(w.img)img.src=w.img;else img.removeAttribute('src');
 $('#no-image').hidden=!!w.img;
 const list=$('#mod-controls');list.replaceChildren();
 const opts=Object.entries(w.choices).filter(([,v])=>v.length);
 $('#reset').disabled=w.lockedDlc||!opts.length;
 if(w.fixedPerk&&parts[w.fixedPerk]){const s=el('p');s.className='notes';const im=el('img');im.src=parts[w.fixedPerk].img;im.alt='';im.width=36;im.height=36;s.append(im,document.createTextNode(' '+parts[w.fixedPerk].displayName+' · Originale'));list.append(s)}
 if(w.lockedDlc||!opts.length){const t=el('p',w.lockedDlc?'Solo consultazione. Questo DLC non è disponibile sul tuo account.':w.iconic?'Preset completo non ancora verificato.':'Accessori compatibili non ancora verificati.');t.className='notes';list.append(t)}
 else{
  const grid=el('div');grid.className='mod-grid';
  for(const [k,values] of opts){
   const l=el('label',partSlots[k]??k), s=el('select'),def=el('option','Di serie');def.value='';s.setAttribute('aria-label',partSlots[k]??k);s.append(def);
   for(const id of values){const o=el('option',parts[id].displayName);o.value=id;s.append(o)}
   s.value=state.choices[k]??'';const im=el('img');im.width=36;im.height=36;im.alt='';const paint=()=>{const p=parts[s.value];im.hidden=!p?.perkType||!p?.img;if(!im.hidden)im.src=p.img};s.onchange=()=>{state.choices[k]=s.value;paint();renderStats()};l.append(s);if(k.startsWith('perk')||k==='ammo'){l.append(im);paint()}grid.append(l)
  }
  list.append(grid);
 }
 renderStats();
}
$('#reset').onclick=()=>{state.choices={};renderWeapon()};
$('#category').onchange=$('#filter').oninput=renderGrid;
for(const [slot,label] of Object.entries(slots)){const b=el('button',label);b.type='button';b.dataset.slot=slot;b.onclick=()=>setSlot(slot);$('#slot-tabs').append(b)}
setSlot('primary');
