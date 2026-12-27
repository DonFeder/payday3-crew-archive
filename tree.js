'use strict';
const $=x=>document.querySelector(x), el=(tag,t)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e};
const key='pd3-crew-archive-v1', cats=PD3_TREE;
const catLabels={Soldier:'Soldato',Ninja:'Ninja',Mechanic:'Meccanista',Hacker:'Hacker',Conman:'Truffatore',Professional:'Professionista'};
const branchLabels={'JUGGERNAUT':'Bisonte','COMMANDO':'Commando','GRENADIER':'Granatiere','GHOST':'Fantasma','SPECIAL OPS':'Operazioni speciali','FOG MACHINE':'Macchina del fumo','ENGINEER':'Ingegnere','SHOTGUNNER':'Fucili a pompa','ELECTRICIAN':'Elettricista','BLACK HAT':'Black Hat','HITMAN':'Sicario','FLASHPOINT':'Flashpoint','IMPOSTER':'Impostore','PILL PUSHER':'Medico','CUTTHROAT':'Lama','PUPPET MASTER':'Burattinaio','LONGSHOT':'Tiratore scelto','AMMO SPECIALIST':'Specialista munizioni'};
const branchMarks={JUGGERNAUT:'Juggernaut',COMMANDO:'LMG_AR_Specialist',GRENADIER:'Frag_Grenade_Specialist',GHOST:'Stealth_Specialist','SPECIAL OPS':'SMG_Specialist','FOG MACHINE':'Grenade_Specialist',ENGINEER:'Engineer',SHOTGUNNER:'Shotgun',ELECTRICIAN:'Shock_Grenade_Specialist','BLACK HAT':'Hacking_and_Recon',HITMAN:'Pistol_Specialist',FLASHPOINT:'Flashbang_Specialist',IMPOSTER:'Casing','PILL PUSHER':'Medic_Specialist',CUTTHROAT:'Throwing_Specialist','PUPPET MASTER':'Manipulation',LONGSHOT:'Sniper_Specialist','AMMO SPECIALIST':'Ammo_Specialist'};
const labels={"DODGE THIS":"Schiva questo","JUDO CHOP":"Colpo di judo","FLOW STATE":"Stato del flusso","SECURITY EXPERT":"Guardia di sicurezza","PUMP THE JAM":"Alza il volume","ADRENALINE JUNKIE":"Adrenalina-dipendente","THRILL SEEKER":"Ricerca del brivido","STRONG-ARMED":"Braccia forzute","KNIFE EXPERT":"Arrotino",'BEAST OF BURDEN':'Bestia da soma','ARMORED UP I':'Armatura bonus I','ARMORED UP II':'Armatura bonus II','EXTRA PROTECTION':'Protezione extra','HEAD GUARD':'Testa protettiva','BASTION':'Bastione','FOCUS FIRE':'Fuoco concentrato','RIFLEMAN':'Fuciliere','STOCKPILE (ASSAULT)':'Riserva d’assalto','BREAKING POINT':'Punto di rottura','HOLLOW-POINT ROUNDS':'Munizioni a punta cava','AMMO FUNNEL':'Munizioni a nastro','BOMBS AWAY':'Bombe su bombe','BURN DAMAGE':'Danni da ustione','SCAVENGER':'Spazzino','SUDDEN IMPACT':'Impatto improvviso','STOCKPILE (FRAG GRENADES)':'Riserva a frammentazione','MAD BOMBER':'Dinamitardo','HALL PASS':'Permesso di accesso','PLAIN SIGHT':'In piena vista','LOCKSMITH':'Scassinamento da manuale','RADIO STAR':'Stella della radio','ELECTRICAL INTERFERENCE':'Interferenza elettrica'};
const label=n=>labels[n.name.toUpperCase()]??n.name.toLowerCase().replace(/(^|[\s-])\p{L}/gu,x=>x.toUpperCase());
const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^a-z0-9]/g,'');
const all=cats.flatMap(c=>c.branches.flatMap(b=>b.nodes.map(n=>({...n,cat:c.name,branch:b.name,id:c.name+':'+b.name+':'+n.name}))));
const byId=new Map(all.map(n=>[n.id,n]));
const lookup=name=>all.find(n=>[n.name,labels[n.name.toUpperCase()]].some(s=>s&&norm(s)===norm(name)));

const state={cat:0,branch:0,selected:new Map(),extras:[],original:null,dirty:false};
const choose=$('#treeLoadout'), budget=$('#treeBudget'), dialog=$('#skillDialog'), hover=$('#skillHover');
const read=()=>{try{const a=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(a)?a.filter(x=>x?.id&&x?.name):[]}catch{return []}};
const chosen=()=>read().find(x=>x.id===choose.value);
let toast;const say=x=>{const n=$('#status');n.textContent=x;n.hidden=false;clearTimeout(toast);toast=setTimeout(()=>{n.hidden=true},3400)};
const spent=(filter=()=>true)=>[...state.selected].filter(([id])=>filter(byId.get(id))).reduce((p,[,s])=>p+s.cost,0);
const used=()=>spent()+state.extras.reduce((p,s)=>p+(Number(s.cost)||0),0);
const cap=()=>Math.max(0,Math.min(51,Math.trunc(Number(budget.value)||0)));
const costAt=(n,rank)=>rank===2?n.cost[0]+n.cost[1]:rank===1?n.cost[0]:0;
const rankOf=n=>state.selected.get(n.id)?.rank||0;
function populate(){
 choose.replaceChildren(el('option','Scegli un loadout'));choose.firstChild.value='';
 for(const b of read()){const o=el('option',b.name);o.value=b.id;choose.append(o)}
 const requested=new URLSearchParams(location.search).get('loadout');
 if(requested&&Array.from(choose.options).some(o=>o.value===requested))choose.value=requested;
 else if(choose.options.length>1)choose.selectedIndex=1;
}
function load(){
 const b=chosen();state.original=b?JSON.stringify(b.skills||[]):null;state.dirty=false;state.selected.clear();state.extras=[];
 budget.value=b?Math.min(51,Math.max(0,Number(b.budget)||0)):42;
 for(const raw of b?.skills||[]){
  if(typeof raw.name!=='string')continue;
  const n=lookup(raw.name);
  if(!n||state.selected.has(n.id))state.extras.push(raw);
  else state.selected.set(n.id,{rank:raw.rank==='Asso'?2:1,cost:Number(raw.cost)||0});
 }
 render();
}
// Each Base or Asso contributes one unlocked rank across its entire category.
const tierRanks={1:0,2:2,3:5,4:8};
function eligible(n,next=state.selected){
 if(!n||n.tier===1)return true;
 const total=[...next].reduce((sum,[id,v])=>{
  const skill=byId.get(id);
  // The skill being checked does not count toward its own gate. Skills
  // in higher tiers cannot prop up a lower tier when refunding ranks.
  return sum+(id!==n.id&&skill?.cat===n.cat&&skill.tier<n.tier?v.rank:0);
 },0);
 return total>=tierRanks[n.tier];
}
const lockedHint=n=>'Equipaggia '+tierRanks[n.tier]+' gradi nelle fasce precedenti di questa categoria (Base e Asso contano un grado ciascuno).';
function allowed(n,rank){
 const prev=state.selected.get(n.id),next=new Map(state.selected);
 if(rank<(prev?.rank||0)){
  if(!rank)next.delete(n.id);else next.set(n.id,{rank,cost:costAt(n,rank)});
  return ![...next.keys()].some(k=>eligible(byId.get(k),state.selected)&&!eligible(byId.get(k),next));
 }
 if(!prev&&!eligible(n,next))return false;
 return used()+costAt(n,rank)-(prev?.cost??0)<=cap();
}
function setRank(n,rank){
 if(!allowed(n,rank))return false;
 if(rank)state.selected.set(n.id,{rank,cost:costAt(n,rank)});else state.selected.delete(n.id);
 state.dirty=true;render();return true;
}
function activate(n){
 const rank=rankOf(n);
 if(rank===2){say('Abilità già ad Asso.');return}
 if(setRank(n,rank+1))return;
 say(!rank&&!eligible(n)?lockedHint(n):'Punti insufficienti per il prossimo grado.');
}
function effect(n){
 return typeof PD3_EFFECTS==='object'&&PD3_EFFECTS[n.name.toUpperCase()]||null;
}
function infoBody(n,compact=false){
 const wrap=el('div'), data=effect(n);
 if(data?.length){
  for(const [i,title] of ['BASE','ASSO'].entries()){
   const line=el('div');line.className='skill-effect';
   line.append(el('strong',title+' · '+(i?'+':'')+n.cost[i]+' pt'),el('p',data[i]||'Effetto non verificato.'));wrap.append(line);
  }
 }else{
  wrap.append(el('p','Base: '+n.cost[0]+' pt · Asso: +'+n.cost[1]+' pt'));
  if(!compact){const a=el('a','Descrizione nel simulatore ufficiale');a.href='https://www.paydaythegame.com/payday3/skills/';a.target='_blank';a.rel='noopener';wrap.append(a)}
 }
 return wrap;
}
function openDetail(n){
 hideHover();
 $('#skillDetailTitle').textContent=label(n);
 $('#skillDetailMeta').textContent=(branchLabels[n.branch]??n.branch)+' · Fascia '+n.tier;
 const body=$('#skillDetailBody');body.replaceChildren(infoBody(n));
 if(!rankOf(n)&&!eligible(n))body.append(el('p',lockedHint(n)));
 else if(rankOf(n)<2&&!allowed(n,rankOf(n)+1))body.append(el('p','Non hai abbastanza punti per il prossimo grado.'));
 const rank=rankOf(n);
 for(const [selector,active,target] of [
  ['#skillRankBase',rank===1,rank===1?0:1],
  ['#skillRankAce',rank===2,rank===2?1:2],
  ['#skillRankClear',false,0]
 ]){
  const button=$(selector);
  if(selector!=='#skillRankClear')button.setAttribute('aria-pressed',String(active));
  button.disabled=(selector==='#skillRankClear'&&!rank)||!allowed(n,target);
  button.onclick=()=>{if(setRank(n,target))openDetail(n)};
 }
 if(!dialog.open)dialog.showModal();
}
function hideHover(){hover.hidden=true}
function showHover(n,b){
 if(dialog.open)return;
 hover.replaceChildren(el('strong',label(n)),infoBody(n,true));hover.hidden=false;
 const bb=b.getBoundingClientRect(),w=hover.offsetWidth,h=hover.offsetHeight;
 hover.style.left=Math.max(8,Math.min(innerWidth-w-8,bb.left+bb.width/2-w/2))+'px';
 hover.style.top=(bb.top-h-8>=8?bb.top-h-8:Math.min(innerHeight-h-8,bb.bottom+8))+'px';
}
function attachTile(b,n){
 let timer,pressed=false,x=0,y=0;
 const stop=()=>{clearTimeout(timer)};
 b.addEventListener('pointerdown',e=>{pressed=false;x=e.clientX;y=e.clientY;if(e.button===0)timer=setTimeout(()=>{pressed=true;openDetail(n)},440)});
 b.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-x,e.clientY-y)>12)stop()});
 for(const event of ['pointerup','pointerleave','pointercancel'])b.addEventListener(event,stop);
 b.addEventListener('contextmenu',e=>{e.preventDefault()});
 b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&matchMedia('(any-hover: hover)').matches)showHover(n,b)});
 b.addEventListener('pointerleave',hideHover);b.addEventListener('blur',hideHover);
 b.addEventListener('keydown',e=>{if(e.key==='F1'){e.preventDefault();openDetail(n)}});
 b.onclick=e=>{if(pressed){e.preventDefault();pressed=false;return}hideHover();activate(n);const next=document.querySelector('[data-skill-index="'+all.indexOf(n)+'"]');if(e.detail===0)next?.focus()};
}
function pager(dest,title,small,prev,next,scope){
 const mk=(mark,txt,fn)=>{const b=el('button',mark);b.type='button';b.setAttribute('aria-label',txt+' '+scope);b.onclick=fn;return b};
 const middle=el('div');middle.className='skill-pager-mid';middle.append(el('strong',title),el('small',small));middle.setAttribute('aria-live','polite');
 dest.replaceChildren(mk('‹','Precedente',prev),middle,mk('›','Successivo',next));
}
function render(){
 const cat=cats[state.cat],branch=cat.branches[state.branch];
 const spentNow=used(), total=cap();
 const points=$('#treePoints');points.textContent=spentNow+'/'+total+' punti usati';points.classList.toggle('warn',spentNow>total);
 points.title=spentNow>total?'Limite di punti superato':(total-spentNow)+' punti disponibili';
 $('#treeNote').textContent=!chosen()?'Crea e salva un loadout per conservare questa build.':state.extras.length?state.extras.length+' abilità inserite a mano restano nel loadout.':'';
 $('#saveSkills').disabled=!chosen()||used()>cap()||!state.dirty;
 const catMove=d=>{state.cat=(state.cat+d+cats.length)%cats.length;state.branch=0;hideHover();render()};
 const branchMove=d=>{state.branch=(state.branch+d+cat.branches.length)%cat.branches.length;hideHover();render()};
 pager($('#treeCats'),catLabels[cat.name],spent(n=>n.cat===cat.name)+' punti spesi',()=>catMove(-1),()=>catMove(1),'categoria');
 const dest=$('#branches');dest.replaceChildren();
 const emblem=el('div');emblem.className='skill-branch-emblem';emblem.setAttribute('aria-hidden','true');
 const mark=el('img');mark.alt='';mark.src='./skills/backdrops/'+branchMarks[branch.name]+'.webp?v=2';mark.width=256;mark.height=256;emblem.append(mark);dest.append(emblem);
 const head=el('div');head.className='skill-pager branch-pager';
 pager(head,branchLabels[branch.name]??branch.name,spent(n=>n.cat===cat.name&&n.branch===branch.name)+' punti attivi',()=>branchMove(-1),()=>branchMove(1),'ramo');dest.append(head);
 for(const tier of [4,3,2,1]){
  const nodes=all.filter(n=>n.cat===cat.name&&n.branch===branch.name&&n.tier===tier);
  const row=el('section');row.className='skill-tier';row.dataset.tier=tier;row.classList.toggle('active',nodes.some(n=>rankOf(n)>0));row.classList.toggle('locked',nodes.every(n=>!rankOf(n)&&!eligible(n)));
  const tierLabel=el('h3','Fascia '+tier);const grid=el('div');grid.className='skill-tiles';
  for(const n of nodes){
   const r=rankOf(n),locked=!r&&!eligible(n),button=el('button');button.type='button';button.className='skill-tile';button.dataset.skillIndex=all.indexOf(n);button.dataset.rank=r;
   button.setAttribute('aria-label',label(n)+(r===2?', Asso':r===1?', Base':locked?', bloccata':'') );
   const badge=el('span',locked||r?'':String(n.cost[0]));badge.className='skill-cost';badge.setAttribute('aria-hidden','true');
   if(r)badge.innerHTML='<svg class="skill-rank-spade" viewBox="0 0 24 24" width="16" height="16"><path d="M12 2C9 6 4 8 4 13a4 4 0 0 0 7 2c0 3-1 4-3 6h8c-2-2-3-3-3-6a4 4 0 0 0 7-2c0-5-5-7-8-11Z"/></svg>';
   if(locked){badge.classList.add('lock');badge.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/></svg>'}
   const iconBox=el('span');iconBox.className='skill-symbol';
   const icon=typeof PD3_SKILL_ICONS==='object'&&PD3_SKILL_ICONS[n.name.toUpperCase()];
   if(icon){const im=el('img');im.src=icon;im.alt='';im.loading='lazy';iconBox.append(im)}else{const mark=el('span',tier===4?'✦':tier===3?'◇':tier===2?'✚':'◆');mark.setAttribute('aria-hidden','true');iconBox.append(mark)}
   if(r===2){
    const frame=el('span');frame.className='skill-ace-frame';frame.setAttribute('aria-hidden','true');
    frame.innerHTML='<svg viewBox="0 0 64 64"><path class="ace-corners" d="M3 18V3H18 M46 3H61V18 M61 46V61H46 M18 61H3V46"/><path class="ace-dashes" d="M29 3H35 M61 29V35 M35 61H29 M3 35V29"/><path class="ace-tips" d="M28 7H36L32 12Z M57 28V36L52 32Z M36 57H28L32 52Z M7 36V28L12 32Z"/></svg>';
    iconBox.append(frame);
   }
   const caption=el('span',label(n));caption.className='skill-caption';button.append(iconBox,badge,caption);attachTile(button,n);grid.append(button);
  }
  row.append(tierLabel,grid);dest.append(row);
 }
}
$('#closeSkillDetail').onclick=()=>dialog.close();
let previous='';populate();previous=choose.value;load();
choose.onchange=()=>{if(state.dirty&&!confirm('Cambiare loadout senza salvare le modifiche?')){choose.value=previous;return}previous=choose.value;load()};
budget.oninput=()=>{state.dirty=true;render()};
$('#saveSkills').onclick=()=>{const b=chosen();if(!b||used()>cap())return;if(JSON.stringify(b.skills||[])!==state.original){say('Le abilità sono cambiate in un’altra scheda. Riapri la pagina prima di salvare.');return}
const skills=[...state.selected].map(([id,s])=>{const n=byId.get(id);return {name:labels[n.name.toUpperCase()]??n.name,rank:s.rank===2?'Asso':'Base',cost:s.cost}}).concat(state.extras);
try{localStorage.setItem(key,JSON.stringify(read().map(x=>x.id===b.id?{...x,budget:String(cap()),patch:x.patch||'Skills 2.0',skills}:x)));state.dirty=false;state.original=JSON.stringify(skills);say('Abilità salvate in '+b.name+'.');render()}catch{say('Il browser non ha salvato le modifiche.')}};
window.addEventListener('beforeunload',e=>{if(state.dirty){e.preventDefault();e.returnValue=''}});
window.addEventListener('scroll',hideHover,{passive:true});
