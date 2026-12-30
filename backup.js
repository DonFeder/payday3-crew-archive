'use strict';
const $=x=>document.querySelector(x), key='pd3-crew-archive-v1';
const fields='name style budget patch notes primary primaryMuzzle primarySight primaryMag primaryOther secondary secondaryMuzzle secondarySight secondaryMag secondaryOther armor plates overkill tool deployable throwable role'.split(' ');
const uid=()=>globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2);
let timer;function say(t){const n=$('#status');n.textContent=t;n.hidden=false;clearTimeout(timer);timer=setTimeout(()=>{n.hidden=true},4500)}
function load(){const a=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(a))throw Error();return a}
function cleanParts(value){const out={};for(const slot of ['primary','secondary','overkill']){const src=value?.[slot];if(!src||typeof src!=='object')continue;const rows=Object.entries(src).filter(([k,v])=>/^[a-z][A-Za-z0-9]{0,30}$/.test(k)&&!['constructor','prototype'].includes(k)&&typeof v==='string'&&v.length<=140).slice(0,30);if(rows.length)out[slot]=Object.fromEntries(rows)}return out}
function clean(v){
 if(typeof v?.name!=='string'||!v.name.trim())return null;
 const o={};
 for(const f of fields)o[f]=typeof v[f]==='string'||typeof v[f]==='number'?String(v[f]).slice(0,3000):'';
 o.name=PD3_V3_STORE.canonicalPresetName(o.name.trim().slice(0,90));
 o.style=['Stealth','Loud','Ibrida'].includes(o.style)?o.style:'Stealth';
 o.budget=String(Math.min(200,Math.max(0,Math.trunc(Number(o.budget)||0))));
 o.skills=(Array.isArray(v.skills)?v.skills:[]).slice(0,100).filter(s=>typeof s?.name==='string'&&s.name.trim()).map(s=>({name:s.name.trim().slice(0,120),skillId:typeof s.skillId==='string'?s.skillId.slice(0,100):undefined,rank:['Asso','Gratis','Equipaggiata'].includes(s.rank)?s.rank:'Base',cost:Math.min(99,Math.max(0,Math.trunc(Number(s.cost)||0)))}));
 o.skillsVersion=String(v.skillsVersion)==='3'?'3':'';o.attachments=cleanParts(v.attachments);
 return o;
}
$('#exportBackup').onclick=()=>{try{const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,builds:load()},null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='pd3-loadout-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);say('Backup esportato.')}catch{say('Archivio non leggibile.')}};
$('#importBackup').onclick=()=>$('#backupFile').click();
$('#backupFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
try{if(f.size>2e6)throw Error();const j=JSON.parse(await f.text());if(j.version!==1||!Array.isArray(j.builds))throw Error();
const a=load(), fingerprints=new Set(a.map(x=>JSON.stringify(clean(x))));let count=0;
for(const raw of j.builds.slice(0,250)){const b=clean(raw);if(!b)continue;const s=JSON.stringify(b);if(fingerprints.has(s))continue;fingerprints.add(s);a.push({...b,id:uid()});count++}
localStorage.setItem(key,JSON.stringify(a));say(count?count+' loadout importati.':'Nessun nuovo loadout da importare.');
}catch{say('Backup non importato. Verifica il file e riprova.')}};

const legacyButton=$('#exportLegacy');if(legacyButton){const backup=PD3_V3_STORE.restoreLegacy(localStorage);legacyButton.hidden=!backup;legacyButton.onclick=()=>{if(!backup)return;const u=URL.createObjectURL(new Blob([backup],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='pd3-backup-pre-3.12.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1200);say('Backup precedente esportato.');};}
