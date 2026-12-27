'use strict';
const PD3_LOADOUT_STATS=(()=>{
const {parts,curves}=PD3_CATALOG;
function rate(points,value){
 if(!Number.isFinite(value)||!value||!points?.length)return 1;
 const ordered=[...points].sort((a,b)=>a.point-b.point);
 if(value<=ordered[0].point)return ordered[0].value;
 if(value>=ordered.at(-1).point)return ordered.at(-1).value;
 const i=ordered.findIndex(p=>p.point>=value),a=ordered[i-1],b=ordered[i];
 return a.value+(b.value-a.value)*(value-a.point)/(b.point-a.point);
}
function rangeShift(points,value){return Number.isFinite(value)&&value!==0?rate(points,value):0}
function calculate(base,selection){
 const out={...base},mods={};
 for(const id of Object.values(selection)){
  const part=parts[id];
  if(!part)continue;
  for(const m of part.attributeModifierMap??[])if(Number.isFinite(m.value))mods[m.attribute]=(mods[m.attribute]??0)+m.value;
  if(Number.isFinite(part.magazineData?.ammoLoaded))out.mag=part.magazineData.ammoLoaded;
  if(Number.isFinite(part.magazineData?.ammoInventoryMax))out.reserve=part.magazineData.ammoInventoryMax;
  if(Number.isFinite(part.targetingData?.targetingMagnification))out.zoom=part.targetingData.targetingMagnification;
 }
 if(Number.isFinite(base.firstDropCm))out.firstDropMetres=(base.firstDropCm+rangeShift(curves.DamageDistance,mods.DamageDistance))/100;
 const speed=rate(curves.OverallReloadPlayRate,mods.OverallReloadPlayRate);
 if(speed>0)for(const k of ['reload','emptyReload'])if(Number.isFinite(out[k]))out[k]/=speed;
 return {out,mods};
}
return {calculate};
})();
