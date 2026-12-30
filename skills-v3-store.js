/* Archive adapter for PAYDAY 3 Skills & Roles, with reversible migration. */
(() => {
  'use strict';
  const D = globalThis.PD3_SKILLS_V3;
  const KEY = 'pd3-crew-archive-v1';
  const BACKUP = 'pd3-skills-legacy-backup-2026-12-27';
  const MARK = 'pd3-skills-v3-migrated-2026-12-27';
  const LOUD_MARK = 'pd3-loud-enforcer-migrated-2026-12-27';
  const STANDARD_MARK = 'pd3-standard-presets-seeded-v1';
  const FIFTY_MARK = 'pd3-presets-50-v1';
  const FIFTY_BACKUP = 'pd3-presets-before-50-2026-12-30';
  const SNIPER_MARK = 'pd3-sniper-2026-12-30';
  const CATALOG_MARK = 'pd3-cost-fix-2026-12-30';
  const PLATES_MARK = 'pd3-mercenary-mix-2026-12-30';
  const CATALOG_BACKUP = 'pd3-before-cost-fix-2026-12-30';
  const additions = {"FULL STEALTH": ["utility-belt", "pied-piper"], "STANDARD STEALTH": ["utility-belt", "pied-piper"], "FULL LOUD": ["breaking-point"], "STANDARD LOUD": ["breaking-point"], "Soma": ["stockpile-bags-plus"], "STANDARD SOMA": ["stockpile-bags-plus"]};
  const PERK_MARK = "pd3-specialties-2026-12-30";
  const PERK_BACKUP = "pd3-before-specialties-2026-12-30";
  const DLC_MARK = "pd3-loud-anti-dozer-2026-12-30";
  const DLC_BACKUP = "pd3-before-anti-dozer-2026-12-30";
  const oldGear = {"FULL LOUD": {"primary": "VF-7S", "overkill": "HET-5 Volpe rossa", "attachments": {"primary": {"sight": "Sight_ClassicRDS", "barrelExtension": "BarrelExt_HybridMB", "grip": "Grip_Biofit", "mag": "VF7S_Mag_Extended"}}}, "STANDARD LOUD": {"primary": "VF-7S", "overkill": "HET-5 Volpe rossa", "attachments": {"primary": {"sight": "Sight_ClassicRDS", "barrelExtension": "BarrelExt_HybridMB", "grip": "Grip_Biofit", "mag": "VF7S_Mag_Extended"}, "secondary": {"sight": "Sight_Box", "mag": "S403_Mag_Extended"}}}};
  const LOUD_BACKUP = 'pd3-loud-before-enforcer-2026-12-27';

  const NAME_MARK = 'pd3-preset-names-2026-12-30-v1';
  const NAME_BACKUP = 'pd3-preset-names-before-2026-12-30-v1';
  const renamedPresets = new Map([['Soma','SOMA'],['SNIPER DLC','SNIPER'],['SNIPER STANDARD','STANDARD SNIPER']]);
  const canonicalPresetName = name => renamedPresets.get(name) ?? name;
  const presetOrder = new Map(['FULL STEALTH','FULL LOUD','SOMA','SNIPER','STANDARD STEALTH','STANDARD LOUD','STANDARD SOMA','STANDARD SNIPER'].map((name,index)=>[name,index]));
  function orderBuilds(builds){
    const rank=b=>presetOrder.get(String(canonicalPresetName(b?.name)??'').trim().toUpperCase())??presetOrder.size;
    return builds.slice().sort((a,b)=>rank(a)-rank(b));
  }
  const isSniperName = name => /^(?:SNIPER(?:\s|$)|STANDARD\s+SNIPER(?:\s|$))/i.test(String(name ?? '').trim());
  const byId = new Map(D.skills.map(s => [s.id, s]));
  const roles = new Map(D.roles.map(r => [r.id,r]));
  const normal = s => String(s ?? '').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
  const byName = new Map(D.skills.flatMap(s=>[[normal(s.name),s],[normal(s.label),s]]));
  const getSkill = s => byId.get(s?.skillId || s?.id) || byName.get(normal(s?.name));
  const getRole = v => roles.get(v) || D.roles.find(r=>[r.name,r.label].some(n=>normal(n)===normal(v)));
  const cap = n=>Math.max(0,Math.min(51,Math.trunc(Number(n)||0)));
  const free = r => new Set(roles.get(r)?.free || []);
  const effective = (r,paid)=>new Set([...free(r),...paid].filter(id=>byId.has(id)));
  const cost = (r,paid)=>[...effective(r,paid)].reduce((n,i)=>n+(free(r).has(i)?0:byId.get(i).cost),0);
  const serialize = (r,paid)=>[...effective(r,paid)].map(i=>{
    const s=byId.get(i), gratis=free(r).has(i);
    return {skillId:i,name:s.label,rank:gratis?'Gratis':'Equipaggiata',cost:gratis?0:s.cost};
  }).sort((a,b)=>a.name.localeCompare(b.name,'it'));
  const applyPreset = (b,p)=>({...b,role:roles.get(p.role).label,budget:String(p.budget),patch:D.version,skillsVersion:'3',skills:serialize(p.role,p.paid)});
  const read = storage => {
    const raw=storage.getItem(KEY);
    if(raw===null)return [];
    const v=JSON.parse(raw);
    if(!Array.isArray(v))throw new Error('Archivio non leggibile');
    return v;
  };
  // Exactly one migration per local browser; never overwrite custom gear or unrelated builds.
  // If duplicate names exist, prefer supplied stable ID; otherwise seed a separate record.
  function migrateCore(storage, seed) {
    const raw=read(storage);
    if(storage.getItem(MARK))return updatePerkPresets(storage, updateDlcPresets(storage, updateFiftyPresets(storage, addStandardPresets(storage, updateLoudPreset(storage, raw, seed), seed), seed), seed), seed);
    const next=raw.slice();
    for(const p of D.presets) {
      const base=seed.find(b=>normal(b.name)===normal(p.name));
      if(!base)throw new Error('Preset non disponibile');
      let idx=next.findIndex(b=>b?.id===base.id);
      if(idx<0){
        const matches=next.map((b,i)=>normal(b?.name)===normal(p.name)?i:-1).filter(i=>i>=0);
        if(matches.length===1)idx=matches[0];
      }
      if(idx>=0){
        if(!p.name.startsWith('STANDARD ')&&String(next[idx].skillsVersion)!=='3')next[idx]=applyPreset(next[idx],D.previousLoudPresets[p.name]||p);
      }else next.push(applyPreset(base,p));
    }
    if(raw.length&&!storage.getItem(BACKUP))storage.setItem(BACKUP,JSON.stringify({version:1,builds:raw}));
    storage.setItem(KEY,JSON.stringify(next));
    storage.setItem(MARK,'1');
    return updatePerkPresets(storage, updateDlcPresets(storage, updateFiftyPresets(storage, addStandardPresets(storage, updateLoudPreset(storage, next, seed), seed), seed), seed), seed);
  }
  // Add the three new standard templates once for existing users; never replace named custom builds.
  function addStandardPresets(storage, builds, seed) {
    if(storage.getItem(STANDARD_MARK))return builds;
    let next=builds.slice();
    for(const p of D.presets.filter(p=>p.name.startsWith('STANDARD '))){
      const base=seed.find(b=>normal(b.name)===normal(p.name));
      if(!base)throw new Error('Preset standard non disponibile');
      if(!next.some(b=>b?.id===base.id||normal(b?.name)===normal(p.name)))next.push(applyPreset(base,p));
    }
    if(next.length!==builds.length)storage.setItem(KEY,JSON.stringify(next));
    storage.setItem(STANDARD_MARK,'1');
    return next;
  }
  // Upgrade the exact previous published FULL LOUD preset once.
  // A customized skills selection, budget or role remains untouched.
  function updateLoudPreset(storage, builds, seed) {
    if(storage.getItem(LOUD_MARK))return builds;
    const preset=D.previousLoudPresets['FULL LOUD'];
    const base=seed.find(b=>normal(b.name)===normal(preset.name));
    const previous=preset.paid.filter(id=>id!=='bastion'&&!additions[preset.name].includes(id)).concat('extra-protection');
    const expected=new Set(previous);
    const idx=builds.findIndex(b=>b?.id===base?.id ||
      (normal(b?.name)===normal(preset.name)&&builds.filter(q=>normal(q?.name)===normal(preset.name)).length===1));
    const b=builds[idx];
    if(b&&String(b.skillsVersion)==='3'&&String(b.budget)==='47'&&getRole(b.role)?.id==='professional'){
      const old=decode(b).paid;
      if(old.size===expected.size&&[...old].every(id=>expected.has(id))){
        if(!storage.getItem(LOUD_BACKUP))storage.setItem(LOUD_BACKUP,JSON.stringify(b));
        builds=builds.slice();
        builds[idx]=applyPreset(b,preset);
        storage.setItem(KEY,JSON.stringify(builds));
      }
    }
    storage.setItem(LOUD_MARK,'1');
    return builds;
  }
  // Upgrade only an exact earlier preset, preserving custom equipment, notes and unrelated builds.
  function updateFiftyPresets(storage, builds, seed) {
    if(storage.getItem(FIFTY_MARK))return builds;
    const next=builds.slice(), backups=[];
    for(const p of D.presets){
      const base=seed.find(b=>normal(b.name)===normal(p.name));
      if(!base)continue;
      let idx=next.findIndex(b=>b?.id===base.id);
      if(idx<0){
        const matches=next.map((b,i)=>normal(b?.name)===normal(p.name)?i:-1).filter(i=>i>=0);
        if(matches.length===1)idx=matches[0];
      }
      const b=next[idx]; if(!b||String(b.skillsVersion)!=='3'||String(b.budget)!=='47'||getRole(b.role)?.id!==p.role)continue;
      const oldPreset=D.previousLoudPresets[p.name]||p;
      const expected=new Set(oldPreset.paid.filter(id=>!(additions[p.name]||[]).includes(id)));
      const old=decode(b).paid;
      if(old.size!==expected.size||![...old].every(id=>expected.has(id)))continue;
      backups.push(b);next[idx]=applyPreset(b,oldPreset);
    }
    if(backups.length){
      if(!storage.getItem(FIFTY_BACKUP))storage.setItem(FIFTY_BACKUP,JSON.stringify(backups));
      storage.setItem(KEY,JSON.stringify(next));
    }
    storage.setItem(FIFTY_MARK,'1');
    return next;
  }
  // Upgrade only the unmodified published loud preset, not user-created/custom setups.
  function updateDlcPresets(storage, builds, seed) {
    if(storage.getItem(DLC_MARK))return builds;
    const next=builds.slice(), backups=[];
    const canonical=v=>JSON.stringify(v??{},Object.keys(v??{}).sort());
    for(const p of D.presets.filter(p=>p.name.includes('LOUD'))){
      const base=seed.find(b=>normal(b.name)===normal(p.name));
      const idx=next.findIndex(b=>b.id===base.id);
      const b=next[idx],old=D.previousLoudPresets[p.name],g=oldGear[p.name];
      if(!b||String(b.budget)!=='50'||getRole(b.role)?.id!==old.role||String(b.skillsVersion)!=='3')continue;
      const paid=decode(b).paid;
      if(paid.size!==old.paid.length||!old.paid.every(id=>paid.has(id)))continue;
      if(b.primary!==g.primary||b.overkill!==g.overkill||canonical(b.attachments?.primary)!==canonical(g.attachments.primary))continue;
      backups.push(b);
      next[idx]=applyPreset({...b,primary:base.primary,overkill:base.overkill,attachments:{...b.attachments,primary:base.attachments.primary},notes:[b.notes,base.notes].filter(Boolean).join('\n')},p);
    }
    if(backups.length){if(!storage.getItem(DLC_BACKUP))storage.setItem(DLC_BACKUP,JSON.stringify(backups));storage.setItem(KEY,JSON.stringify(next));}
    storage.setItem(DLC_MARK,'1');
    return next;
  }
  function updatePerkPresets(storage, builds, seed) {
    if(storage.getItem(PERK_MARK))return builds;
    const next=builds.slice(),backups=[];
    for(let i=0;i<next.length;i++){
      const b=next[i],base=seed.find(q=>q.id===b?.id);
      if(!base)continue;
      const attachments={...b.attachments};let changed=false;
      for(const slot of ['primary','secondary','overkill']){
        if(b[slot]!==base[slot])continue;
        const picks={...attachments[slot]};
        for(const [group,val] of Object.entries(base.attachments?.[slot]||{})){
          if((group.startsWith('perk')||group==='ammo')&&!picks[group]){picks[group]=val;changed=true;}
        }
        if(Object.keys(picks).length)attachments[slot]=picks;
      }
      if(changed){backups.push(b);next[i]={...b,attachments};}
    }
    if(backups.length){if(!storage.getItem(PERK_BACKUP))storage.setItem(PERK_BACKUP,JSON.stringify(backups));storage.setItem(KEY,JSON.stringify(next));}
    storage.setItem(PERK_MARK,'1');return next;
  }
  // Seed the two real Victus sniper loadouts once for existing installations.
  // Update only exact shipped Loud skills and reflect actual game skill cost in other builds.
  function migrate(storage, seed) {
    let builds=migrateCore(storage,seed);
    if(!storage.getItem(SNIPER_MARK)){
      const next=builds.slice();
      for(const p of D.presets.filter(p=>p.name.startsWith('SNIPER '))){
        const base=seed.find(x=>normal(x.name)===normal(p.name));
        if(!next.some(b=>b.id===base.id||normal(b.name)===normal(p.name)))next.push(applyPreset(base,p));
      }
      if(next.length!==builds.length)storage.setItem(KEY,JSON.stringify(next));
      storage.setItem(SNIPER_MARK,'1');builds=next;
    }
    if(!storage.getItem(CATALOG_MARK)){
      const backups=[],next=builds.map(b=>{
        if(String(b.skillsVersion)!=='3'||!Array.isArray(b.skills))return b;
        const p=D.presets.find(p=>p.name.endsWith('LOUD')&&normal(p.name)===normal(b.name));
        let paid=decode(b).paid;
        if(p&&getRole(b.role)?.id===p.role&&String(b.budget)==='50'&&paid.has('scavenger')&&paid.size===p.paid.length+1&&p.paid.every(id=>paid.has(id)))paid.delete('scavenger');
        const rows=b.skills.filter(x=>getSkill(x)?.id!=='scavenger'||paid.has('scavenger')).map(x=>getSkill(x)?.id==='crack-shot'&&x.rank!=='Gratis'?{...x,cost:5}:x);
        if(JSON.stringify(rows)===JSON.stringify(b.skills))return b;
        backups.push(b);return {...b,skills:rows};
      });
      if(backups.length){if(!storage.getItem(CATALOG_BACKUP))storage.setItem(CATALOG_BACKUP,JSON.stringify(backups));storage.setItem(KEY,JSON.stringify(next));}
      storage.setItem(CATALOG_MARK,'1');builds=next;
    }
    if(!storage.getItem(PLATES_MARK)){
      const next=builds.map(b=>['FULL LOUD','STANDARD LOUD'].includes(b.name)&&b.armor==='Armatura da mercenario'&&b.plates==='4 × Impatto'?{...b,plates:'Resistente / Impatto / Resistente / Impatto'}:b);
      if(next.some((b,i)=>b!==builds[i])){storage.setItem('pd3-before-mercenary-mix-2026-12-30',JSON.stringify(builds.filter((b,i)=>b!==next[i])));storage.setItem(KEY,JSON.stringify(next))}
      storage.setItem(PLATES_MARK,'1');builds=next;
    }
    // Rename existing presets in place once. Never recreate or replace a build.
    if(!storage.getItem(NAME_MARK)){
      const changes=builds.filter(b=>canonicalPresetName(b.name)!==b.name);
      if(changes.length){
        const next=builds.map(b=>canonicalPresetName(b.name)===b.name?b:{...b,name:canonicalPresetName(b.name)});
        if(!storage.getItem(NAME_BACKUP))storage.setItem(NAME_BACKUP,JSON.stringify(changes.map(b=>({id:b.id,name:b.name}))));
        storage.setItem(KEY,JSON.stringify(next));builds=next;
      }
      storage.setItem(NAME_MARK,'1');
    }
    return builds;
  }
  const restoreLegacy = storage=>storage.getItem(BACKUP);
  // Legacy trees use Base/Asso and cannot be reliably converted. Keep them untouched until an explicit save.
  function decode(b) {
    const isV3=String(b?.skillsVersion)==='3';
    const role=getRole(b?.role)?.id || 'professional';
    const paid=new Set();
    if(isV3)for(const raw of b.skills||[]){
      const n=getSkill(raw);
      if(n && !free(role).has(n.id))paid.add(n.id);
    }
    return {role,paid,budget:cap(isV3?b.budget:50),legacy:!isV3&&Boolean(b?.skills?.length)};
  }
  function save(storage, id, initial, role, paid, budget){
    const builds=read(storage),idx=builds.findIndex(b=>b.id===id);
    if(idx<0)throw new Error('Loadout non disponibile');
    const b=builds[idx];
    if(JSON.stringify([b.skills,b.role,b.budget,b.skillsVersion])!==initial)throw new Error('Loadout modificato in un’altra scheda: ricarica prima di salvare.');
    if(!roles.has(role)||cost(role,paid)>cap(budget))throw new Error('Punti insufficienti');
    if(String(b.skillsVersion)!=='3' && b.skills?.length){
      const prior=storage.getItem(BACKUP);
      const snapshot=prior?JSON.parse(prior):{version:1,builds:[]};
      if(!snapshot.builds.some(x=>x.id===b.id&&JSON.stringify(x.skills)===JSON.stringify(b.skills))){
        snapshot.builds.push(b);storage.setItem(BACKUP,JSON.stringify(snapshot));
      }
    }
    const out={...b,role:roles.get(role).label,budget:String(cap(budget)),patch:D.version,skillsVersion:'3',skills:serialize(role,paid)};
    builds[idx]=out;storage.setItem(KEY,JSON.stringify(builds));return out;
  }
  globalThis.PD3_V3_STORE={KEY,BACKUP,MARK,LOUD_MARK,LOUD_BACKUP,STANDARD_MARK,FIFTY_MARK,FIFTY_BACKUP,DLC_MARK,DLC_BACKUP,PERK_MARK,PERK_BACKUP,SNIPER_MARK,CATALOG_MARK,CATALOG_BACKUP,NAME_MARK,NAME_BACKUP,canonicalPresetName,orderBuilds,isSniperName,byId,roles,normal,getSkill,getRole,cap,free,effective,cost,serialize,read,applyPreset,migrate,decode,save,restoreLegacy};
})();
