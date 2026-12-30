/* PAYDAY 3 in-game price data and a pure, per-loadout calculator.
 * Sources and limits: research/pd3-loadout/costs.md.
 * Currency is never converted; no real-world payment or ownership is inferred.
 */
(() => {
'use strict';
const wiki=name=>'https://jpngamerswiki.com/payday3/?'+encodeURIComponent(name);
const price=(cash=0,stacks=0,note='')=>({cash,stacks,note});
const C=(value,note)=>price(value,0,note), S=(value,note)=>price(0,value,note);
const unknown=(note='')=>({cash:null,stacks:null,note});
const WI='https://www.paydaythegame.com/news/payday3/2026/05/bts-andrej-4/';
const JACKET='https://www.paydaythegame.com/news/payday3/2025/02/update-2-0-1/';
const weapons={
 'CAR-4':{price:C(200000,'Una copia è già inclusa nella dotazione iniziale; è il prezzo di listino di una copia.'),
  source:wiki('CAR-4'), mods:{
    Sight_ClassicRDS:C(10000),Sight_Tactical:C(10000),Sight_Compact:C(100000),Sight_Projection:C(100000),Sight_ViewPoint:C(100000),Sight_Sheath:S(50),Sight_Lined:S(50),
    BarrelExt_Express:C(10000),BarrelExt_BeveledSilencer:C(10000),BarrelExt_HybridMB:C(100000),BarrelExt_PipedSilencer:C(100000),BarrelExt_IndentComp:C(100000),BarrelExt_CylindricSilencer:C(100000),
    CAR4_Barrel_CQC:C(100000),CAR4_Barrel_Ranged:S(50),Grip_Tac:C(10000),Grip_Biofit:C(100000),Grip_Perforated:C(100000),
    CAR4_Mag_Compact:C(100000),CAR4_Mag_Quick:C(100000),CAR4_Mag_Extended:S(50),
    Stock_LightFrame:C(100000),Stock_PaddedTube:C(100000),Stock_HQ:C(100000),Stock_TQ:S(50),
    VerticalGrip_Cylinder:C(10000),VerticalGrip_Stub:C(100000),VerticalGrip_AngledGhost:C(100000),VerticalGrip_QuickHold:S(50)
  }},
 'KU-59':{price:C(225000),source:wiki('KU-59'),mods:{
    BarrelExt_BeveledSilencer:C(10000),BarrelExt_Express:C(10000),BarrelExt_CylindricSilencer:C(100000),BarrelExt_PipedSilencer:C(100000),BarrelExt_HybridMB:C(100000),BarrelExt_IndentComp:S(50),
    KU59_Barrel_TradGrip:C(100000),KU59_Barrel_Rail:S(50),KU59_Grip_Biofit:C(100000),KU59_Grip_Perforated:C(100000),KU59_Grip_Tac:S(50),
    Stock_LightFrame:C(10000),Stock_PaddedTube:C(100000),Stock_TQ:C(100000),Stock_HQ:C(100000),
    Sight_ClassicRDS:C(10000),Sight_Projection:C(10000),Sight_Lined:C(100000),Sight_Compact:C(100000),Sight_Sheath:C(100000),Sight_Tactical:C(100000),Sight_ViewPoint:S(50),
    VerticalGrip_Cylinder:C(100000),VerticalGrip_AngledGhost:C(100000),VerticalGrip_Stub:C(100000),VerticalGrip_QuickHold:C(100000)
 }},
 'Signature 40':{price:C(75000,'Una copia è già inclusa nella dotazione iniziale; è il prezzo di listino di una copia.'),source:wiki('Signature 40'),mods:{
    Sight_LED:C(100000),Sight_Slate:C(100000),Sight_Box:S(50),BarrelExt_ObeliskSilencer:C(0),BarrelExt_CompactComp:C(10000),BarrelExt_SkeletonizedComp:C(100000),BarrelExt_SnubSilencer:C(100000),BarrelExt_PartedComp:S(50),S40_Mag_Quick:C(100000),S40_Mag_Extended:S(50),S40_Grip_Hardwood:C(10000),S40_Grip_Embossed:C(100000),S40_Grip_Tac:C(100000)
 }},
 'Signature 403':{price:C(75000),source:wiki('Signature 403'),mods:{
    S403_Mag_Quick:C(100000),S403_Mag_Extended:S(50),BarrelExt_CompactComp:C(10000),BarrelExt_ObeliskSilencer:C(100000),BarrelExt_SkeletonizedComp:C(100000),BarrelExt_SnubSilencer:C(100000),BarrelExt_PartedComp:S(50),Sight_LED:C(10000),Sight_Slate:C(100000),Sight_Box:S(50),S403_Grip_Friction:C(100000),S403_Grip_Grained:C(100000),S403_Grip_Ribbed:C(100000)
 }},
 'WAR-45':{price:C(200000),source:wiki('WAR-45'),dlc:'Syntax Error Weapon Pack'},
 'Zokas-17':{price:C(225000),source:wiki('Zokas -17')},
 'Reinfeld 900S':{price:C(500000),source:wiki('Reinfeld 900S'),mods:{
    Sight_Primed:C(10000),Sight_Fluted:C(100000),Sight_Lined:C(100000),Sight_ViewPoint:S(50),R900S_Barrel_CQC:C(100000),R900S_Barrel_Ranged:C(100000),R900S_Mag_Extended:C(100000),R900S_Stock_Lightweight:C(100000),R900S_Stock_HardWood:C(100000),
    BarrelExt_HybridMB:C(10000),BarrelExt_Express:C(100000),BarrelExt_Torque:C(100000),BarrelExt_IndentComp:C(100000),BarrelExt_Ridged:S(50)
 }},
 'Demone':{price:unknown()},
 'Promessa di libertà':{price:unknown('Arma iconica: sblocco/prezzo in gioco da verificare.')},
 'Decadenza di Miami':{price:unknown('Prezzo in gioco da verificare, dopo lo sblocco del pacchetto.'),source:JACKET,dlc:'Jacket Character Pack'},
 'La Lancia':{price:unknown('Inclusa nell’Assassin Pack; eventuale acquisto nel gioco non verificato.'),source:'https://www.xbox.com/en-US/games/store/payday-3-assassin-pack/9NHJQC22FVB0',dlc:'Assassin Pack'},
 'Marcom Mamba MGL':{price:C(0,'Dotazione iniziale, nessun prezzo di acquisto indicato.'),source:wiki('Marcom Mamba MGL')},
 'HET-5 Volpe rossa':{price:C(0,'Sblocco al livello 40; nessun prezzo di acquisto indicato.'),source:wiki('HET-5 Red Fox'),mods:{
    ov_spotter:C(300000),ov_dead:C(300000),ov_revved:C(300000)
 },modSource:'Gioco • 30/12/2026'},
 'Intercettatore':{price:unknown('Sblocco, prezzo di acquisto non pubblicato.'),source:wiki('インターセプター'),mods:{
    ov_efficiency:C(300000),ov_signal:C(300000)
 },modSource:'Gioco • 30/12/2026'},
 'Karl Alfred M606':{price:unknown('Sblocco nel DLC, eventuale prezzo nel gioco non pubblicato.'),source:wiki('Karl Alfred M606'),dlc:'Swedish Weapon Pack'}
};
const gear={
 'Microcamera':{...C(0,'Dotazione iniziale.'),source:wiki('ツール')},
 'Jammer':{...unknown('Sblocco al livello 20; prezzo non pubblicato.'),source:wiki('ツール')},
 'Sensore di movimento':{...unknown('Sblocco al livello 30; prezzo non pubblicato.'),source:wiki('ツール')},
 'Mina infrasonica':{...unknown('Sblocco al livello 10; prezzo non pubblicato.'),source:wiki('ツール')},
 'Borsa medica':{...C(0,'Dotazione iniziale.'),source:wiki('設置型アイテム')},
 'Sacca di munizioni':{...C(0,'Dotazione iniziale.'),source:wiki('設置型アイテム')},
 'Borsa per armatura':{...unknown('Sblocco al livello 2; prezzo non pubblicato.'),source:wiki('設置型アイテム')},
 'Granata a frammentazione':{...C(0,'Dotazione iniziale.'),source:wiki('投擲物')},
 'Pugnale da lancio':{...unknown('Sblocco al livello 16; prezzo non pubblicato.'),source:wiki('投擲物')},
 'Granata accecante':{...unknown('Sblocco al livello 7; prezzo non pubblicato.'),source:wiki('投擲物')}
};
const aliases={'ECM Jammer':'Jammer','MicroCam':'Microcamera','Mina subsonica':'Mina infrasonica','Borsa armatura':'Borsa per armatura','Borsa munizioni':'Sacca di munizioni','Coltello da lancio':'Pugnale da lancio'};
const labels={primary:'Primaria',secondary:'Secondaria',overkill:'Overkill',armor:'Armatura',tool:'Gadget',deployable:'Piazzabile',throwable:'Lanciabile',plates:'Piastre'};
function calculate(build={}, catalog={}){
  const rows=[],dlcs=new Set();
  const entries=catalog.entries??[],parts=catalog.parts??{};
  const add=(group,label,p,source)=>rows.push({group,label,...p,source:source??null});
  for(const slot of ['primary','secondary','overkill']){
    const model=String(build[slot]??'').trim(); if(!model)continue;
    const item=weapons[model],entry=entries.find(w=>w.slot===slot&&w.name===model);
    if(item?.dlc)dlcs.add(item.dlc);else if(entry?.lockedDlc||entry?.access==='DLC posseduto')dlcs.add(model+' (DLC)');
    add('Armi',labels[slot]+' · '+model,item?.price??unknown(),item?.source);
    if(entry?.fixedPerk){
      const p=parts[entry.fixedPerk];add('Specialità',model+' · '+(p?.it??p?.displayName??entry.fixedPerk),C(0,'Compresa nell’arma iconica.'),item?.source);
    }
    if(entry?.iconic)continue;
    for(const [key,id] of Object.entries(build.attachments?.[slot]??{})){
      if(!id)continue;
      // A stale choice for a different weapon is not a selected modification.
      if(entry&&!entry.choices?.[key]?.includes(id))continue;
      const p=parts[id],specialty=key.startsWith('perk')||key==='ammo';
      const cost=item?.mods?.[id]??unknown(specialty&&slot==='overkill'?'Acquisto in dollari confermato dal dev blog; cifra non verificata.':'');
      add(specialty?'Specialità':'Modifiche',model+' · '+(p?.it??p?.displayName??String(id)),cost,item?.mods?.[id]?(item?.modSource??item?.source):specialty&&slot==='overkill'?WI:null);
    }
  }
  for(const key of ['armor','plates','tool','deployable','throwable']){
    const raw=String(build[key]??'').trim();if(!raw)continue;
    const p=gear[aliases[raw]??raw];
    add('Equipaggiamento',labels[key]+' · '+raw,p??unknown(),p?.source);
  }
  const sum=(acc,row)=>({cash:acc.cash+(row.cash??0),stacks:acc.stacks+(row.stacks??0),unknown:acc.unknown+Number(row.cash===null||row.stacks===null)});
  const total=rows.reduce(sum,{cash:0,stacks:0,unknown:0});
  const groups=['Armi','Modifiche','Specialità','Equipaggiamento'].map(name=>({name,...rows.filter(r=>r.group===name).reduce(sum,{cash:0,stacks:0,unknown:0})}));
  return {...total,rows,groups,dlcs:[...dlcs]};
}
const fmt=v=>new Intl.NumberFormat('it-IT').format(v);
const make=(tag,t,cls)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;if(cls)e.className=cls;return e};
function amount(type,value,caption,partial=false){
  const span=make('span',undefined,'cost-amount cost-'+type),img=make('img');
  img.src='./gear/currency/'+(type==='cash'?'cash':'stack')+'.webp';img.alt='';img.width=22;img.height=22;
  span.append(img,make('strong',value===null?'—':fmt(value)));
  if(caption)span.append(make('small',caption));
  span.setAttribute('aria-label',(value===null?'Importo non verificato':(partial?'Subtotale documentato: ':'')+fmt(value))+' '+(type==='cash'?'dollari di gioco':'C-Stacks'));
  return span;
}
function render(target,build,catalog){
  if(!target)return;const c=calculate(build,catalog);target.replaceChildren();
  target.append(make('h3','Costo build'));
  if(!c.rows.length){target.append(make('p','Seleziona un equipaggiamento per calcolare il costo.'));return}
  const totals=make('div',undefined,'cost-totals'),label=make('p',c.unknown?'SUBTOTALE DOCUMENTATO':'TOTALE DI LISTINO','cost-total-label');
  const noPrice=c.unknown>0&&!c.cash&&!c.stacks;
  totals.append(amount('cash',noPrice?null:c.cash,'Dollari',c.unknown>0),amount('stacks',noPrice?null:c.stacks,'C-Stacks',c.unknown>0));
  target.append(label,totals);
  if(c.unknown)target.append(make('p',c.unknown+' '+(c.unknown===1?'prezzo non verificato':'prezzi non verificati')+' · '+(noPrice?'nessun importo monetario verificato.':'il totale reale può essere maggiore.'),'cost-incomplete'));
  const details=make('details',undefined,'cost-details');
  details.append(make('summary','Dettaglio prezzi e sblocchi'));
  for(const g of c.groups){
    const rows=c.rows.filter(r=>r.group===g.name);if(!rows.length)continue;
    const h=make('div',undefined,'cost-group');
    h.append(make('b',g.name),amount('cash',g.cash),amount('stacks',g.stacks));
    if(g.unknown)h.append(make('small',g.unknown+' n.d.'));
    details.append(h);
    const list=make('ul');
    for(const r of rows){
      const li=make('li'),name=make('span',r.label),val=make('span',undefined,'cost-line-value');
      if(r.cash===null||r.stacks===null)val.append(make('small','Non verificato'));
      else if(!r.cash&&!r.stacks)val.append(make('small','Incluso / sblocco'));
      else{if(r.cash)val.append(amount('cash',r.cash));if(r.stacks)val.append(amount('stacks',r.stacks))}
      li.append(name,val);
      if(r.note||r.source){
        const note=make('small',undefined,'cost-line-note');
        if(r.note)note.append(document.createTextNode(r.note+' '));
        if(r.source?.startsWith('https://')){const a=make('a','Fonte');a.href=r.source;a.target='_blank';a.rel='noopener';note.append(a)}
        else if(r.source)note.append(document.createTextNode(r.source));
        li.append(note);
      }
      list.append(li);
    }
    details.append(list);
  }
  if(c.dlcs.length)details.append(make('p','DLC richiesti: '+c.dlcs.join(', ')+'. Il prezzo in denaro reale non è incluso.'));
  target.append(details,make('small','Prezzi di listino riportati dal gioco (30/12/2026) o dalla wiki; non è il saldo da spendere ora. Proprietà, dotazione iniziale, sconti, sblocchi e prezzi non verificati possono cambiare la spesa. Nessuna conversione in valuta reale.','cost-footnote'));
}
const api={calculate,render};globalThis.PD3_BUILD_COSTS=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})();
