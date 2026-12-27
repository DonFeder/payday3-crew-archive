'use strict';
const detail={
 'Gold & Sharke':{source:'https://steamcommunity.com/sharedfiles/filedetails/?id=3057096910',floors:{'Piano terra':[['Atrio e casse','Zona','Riferimento per orientarsi: le casse si affacciano sull’atrio.'],['Human Resources','Obiettivo','Il PC indica quale ufficio ospita la tessera rossa.'],['Uffici direttivi','Spawn variabile','La tessera rossa è nell’ufficio indicato dal PC di HR, non sempre nello stesso.'],['Cancello dorato','Obiettivo','Usa la tessera rossa sul lettore del gioco.']], 'Piano superiore':[['Server Room','Obiettivo','PC di decrittazione dei codici del caveau.'],['Ufficio IT','Obiettivo','PC di autorizzazione richiesto dal gioco durante la decrittazione.'],['Caveau','Bottino','Controlla il caveau per le borse e gli obiettivi della missione.']], 'Garage e servizi':[['Sala pausa','Spawn variabile','Possibile telefono QR; controlla anche gli altri spawn della partita.'],['Garage','Zona','Zona sotterranea: posizione della consegna variabile a seconda del colpo.']]}},
 'Prendi l’arte (Under the Surphaze)':{source:'https://www.reddit.com/r/paydaytheheist/comments/183lqak/',floors:{'Gallerie':[['Sale espositive','Bottino','Cerca i quadri richiesti dal gioco e annota in quale sala li trovi.'],['Esposizione Uma Ladette','Obiettivo','Verifica l’opera autentica: la posizione non è garantita.']], 'Zone di servizio':[['Uffici','Obiettivo','Consulta il PC con gli indizi sugli obiettivi del museo.'],['Zona di consegna','Zona','Segui l’indicatore in gioco per il punto attivo in questa partita.']]}}
};
const heists=[
 ['no-rest','No Rest for the Wicked','I cattivi non dormono mai','banca'],
 ['road-rage','Road Rage','','strada'],
 ['dirty-ice','Dirty Ice','','gioielleria'],
 ['rock-the-cradle','Rock the Cradle','Razzia sfrenata','locale'],
 ['under-the-surphaze','Prendi l’arte','Under the Surphaze','museo','Prendi l’arte (Under the Surphaze)'],
 ['gold-and-sharke','Gold & Sharke','','banca','Gold & Sharke'],
 ['99-boxes','99 Boxes','','deposito'],
 ['touch-the-sky','Touch the Sky','','attico'],
 ['cook-off','Cook Off','','laboratorio'],
 ['turbid-station','Turbid Station','','ferrovia'],
 ['syntax-error','Syntax Error','','server'],
 ['boys-in-blue','Boys in Blue','','commissariato'],
 ['houston-breakout','Houston Breakout','Evasione di Houston','tribunale'],
 ['diamond-district','Diamond District','','gioiellerie'],
 ['fear-and-greed','Fear & Greed','','borsa'],
 ['first-world-bank','Prima Banca Mondiale','First World Bank','banca'],
 ['party-powder','Party Powder','','deposito'],
 ['delivery-charge','Delivery Charge','','dogana'],
 ['shopping-spree','Shopping Spree','','centro commerciale'],
 ['bank-withdrawal','Bank Withdrawal','No Rest for the Wicked','banca',null,'Smash & Grab'],
 ['search-and-seizure','Search and Seizure','Boys in Blue','commissariato',null,'Smash & Grab'],
 ['feeding-frenzy','Feeding Frenzy','Gold & Sharke','banca',null,'Variante']
];
const $=id=>document.getElementById(id);
const make=(tag,w,cls)=>{const e=document.createElement(tag);if(w)e.textContent=w;if(cls)e.className=cls;return e};
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'');
const floorMemory=new Map();
const approachMemory=new Map();
const labels=['Colpi','Smash & Grab','Variante'];
const guides={
 'first-world-bank':'https://payday3wiki.site/guides/payday-3-first-world-bank/',
 'under-the-surphaze':'https://payday3wiki.site/guides/payday-3-under-the-surphaze/',
 'no-rest':'https://payday3wiki.site/guides/payday-3-no-rest-for-the-wicked-walkthrough/',
 'dirty-ice':'https://payday3wiki.site/guides/payday-3-dirty-ice-walkthrough/',
 'cook-off':'https://payday3wiki.site/guides/payday-3-cook-off/',
 'rock-the-cradle':'https://payday3wiki.site/guides/payday-3-rock-the-cradle-stealth/',
 'syntax-error':'https://payday3wiki.site/guides/payday-3-syntax-error-red-keycard/',
 'feeding-frenzy':'https://www.paydaythegame.com/news/payday3/2026/10/update-3-10/#feeding-frenzy'
};
const guideReferences={
 '99-boxes':['Rifacimento ufficiale 3.7','https://www.paydaythegame.com/news/payday3/2026/07/update-3-7/'],
 'touch-the-sky':['Rifacimento ufficiale 3.6','https://www.paydaythegame.com/news/payday3/2026/06/update-3-6/'],
 'turbid-station':['Rifacimento ufficiale 3.5','https://www.paydaythegame.com/news/payday3/2026/05/update-3-5/'],
 'delivery-charge':['Nota del level designer','https://www.paydaythegame.com/news/payday3/2025/08/delivery-charge-interview/'],
 'shopping-spree':['Note ufficiali','https://www.paydaythegame.com/news/payday3/2026/01/update-3-1/'],
 'bank-withdrawal':['Run stealth (dal min 15:50)','https://www.youtube.com/watch?v=K0iirp1W-ZE&t=950s'],
 'search-and-seizure':['Run stealth (dal min 0:47)','https://www.youtube.com/watch?v=K0iirp1W-ZE&t=47s']
};
const displayGroup=h=>h[5]||'Colpi';
function drawIndex(){
 const q=normalize($('mission-search').value.trim()).split(/\s+/).filter(Boolean);
 const result=heists.filter(h=>q.every(k=>normalize(h.slice(1,4).join(' ')).includes(k)));
 $('mission-count').textContent=result.length===0?'Nessun colpo trovato.':result.length===1?'1 risultato':result.length+' colpi e varianti';
 const blocks=[];
 for(const kind of labels){
  const group=result.filter(h=>displayGroup(h)===kind);if(!group.length)continue;
  const section=make('section',null,'atlas-group');
  section.append(make('h2',kind==='Variante'?'Variante':kind));
  const list=make('ul',null,'atlas-grid');
  for(const h of group){
   const li=make('li');const a=make('a',null,'atlas-tile');a.href='#'+h[0];
   const words=make('span',null,'atlas-words'); words.append(make('strong',h[1]));
   if(h[2])words.append(make('small',h[2]));
   const end=make('span',h[4]?'Guida + mappa':'Guida','atlas-arrow has-map');
   a.append(words,end);li.append(a);list.append(li);
  }
  section.append(list);blocks.push(section);
 }
 $('mission-list').replaceChildren(...blocks);
}
function showFloor(m,h){
 const key=$('floor-select').value;floorMemory.set(h[0],key);
 $('points-list').replaceChildren(...m.floors[key].map(([name,type,desc])=>{
  const li=make('li');li.append(make('small',type,'point-type'),make('strong',name),make('p',desc));return li;
 }));
}
function render(){
 const h=heists.find(t=>location.hash.slice(1)===t[0]);
 $('atlas-index').hidden=!!h;$('atlas-detail').hidden=!h;
 if(!h){drawIndex();return;}
 const m=detail[h[4]];const family=displayGroup(h);
 $('mission-kind').textContent=(family==='Colpi'?'Colpo':family)+' / '+h[3];
 $('mission-title').textContent=h[1];$('mission-alias').textContent=h[2];$('mission-alias').hidden=!h[2];
 $('map-note').textContent=m?'Planimetria della community. Usala per orientarti: gli spawn possono cambiare.':'Non ho ancora una planimetria verificata per questo colpo.';
 const link=$('map-source');link.hidden=!m;if(m)link.href=m.source;else link.removeAttribute('href');
 const [mode,...steps]=heistQuickGuides[h[0]];
 const walkthrough=heistWalkthroughs[h[0]];
 $('mission-guide-title').textContent=walkthrough?'Guida passo passo':'Guida rapida';
 const choices=$('mission-guide-choices');
 choices.hidden=!walkthrough||walkthrough.paths.length<2;
 choices.replaceChildren();
 if(walkthrough){
   const buttons=walkthrough.paths.map(path=>{
     const b=make('button',path.mode);b.type='button';
     b.addEventListener('click',()=>showPath(path.mode));return b;
   });
   function showPath(selected){
     approachMemory.set(h[0],selected);
     const path=walkthrough.paths.find(p=>p.mode===selected);
     buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(walkthrough.paths[i]===path)));
     $('mission-guide-mode').textContent=path.goal;
     $('mission-guide-steps').replaceChildren(...path.steps.map(([title,body])=>{
       const li=make('li');li.append(make('strong',title),make('p',body));return li;
     }));
   }
   choices.append(...buttons);
   showPath(approachMemory.get(h[0])||walkthrough.paths[0].mode);
 }else{
   $('mission-guide-mode').textContent=mode;
   $('mission-guide-steps').replaceChildren(...steps.map(step=>make('li',step)));
 }
 const sources=[];
 if(walkthrough){
   const extra=make('a',walkthrough.sourceLabel||'Note ufficiali sull’aggiornamento','atlas-guide');
   extra.href=walkthrough.source;extra.target='_blank';extra.rel='noopener noreferrer';sources.push(extra);
 }
 if(guides[h[0]]&&h[0]!=='cook-off'){
   const official=h[0]==='feeding-frenzy';
   const extra=make('a',official?'Note ufficiali ↗':'Guida approfondita ↗','atlas-guide');
   extra.href=guides[h[0]];extra.target='_blank';extra.rel='noopener noreferrer';sources.push(extra);
 }
 const reference=guideReferences[h[0]];
 if(reference){
   const extra=make('a',reference[0]+' ↗','atlas-guide');
   extra.href=reference[1];extra.target='_blank';extra.rel='noopener noreferrer';sources.push(extra);
 }
 $('mission-guide-links').replaceChildren(...sources);
 $('atlas-points').hidden=!m;
 if(m){
  const select=$('floor-select');select.replaceChildren(...Object.keys(m.floors).map(v=>new Option(v,v)));
  if(floorMemory.has(h[0]))select.value=floorMemory.get(h[0]);
  select.onchange=()=>showFloor(m,h);showFloor(m,h);
 }
}
$('mission-search').addEventListener('input',drawIndex);
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);const target=$('atlas-index').hidden?$('mission-title'):$('atlas-title');target.focus({preventScroll:true});});
render();
