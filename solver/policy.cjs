"use strict";
const {solve}=require("./core.cjs");
module.exports=(function makePolicy(solve){
 const CAP=120000;
 function staged(f,arm,cap=CAP){
   if(!["R","PB","PC","G"].includes(arm)||!Number.isSafeInteger(cap)||cap<2)throw Error("invalid schedule");
   const prefix=solve(f,"A",Math.min(11999,cap-2)); // actual frozen cap is 120000
   let overhead=2;
   let second=null,route=null;
   if(prefix.verdict==="UNKNOWN"&&cap-prefix.work>overhead+2+(arm==="G"?3:0)){
     overhead+=2;
     if(arm==="G"){overhead+=3;route=f.clauses.length<=f.n?"C":"B";}
     else route=({R:"A",PB:"B",PC:"C"})[arm];
     second=solve(f,route,cap-prefix.work-overhead);
   }
   const final=second??prefix,work=prefix.work+(second?.work??0)+overhead;
   const phases={scheduler:overhead};
   for(const [k,v] of Object.entries(prefix.phases))phases["prefix_"+k]=v;
   if(second)for(const [k,v] of Object.entries(second.phases))phases["second_"+k]=v;
   const detail=r=>({arm:r.arm,verdict:r.verdict,work:r.work,valid:r.valid,reason:r.reason,phases:r.phases,stats:r.stats});
   return {arm,verdict:final.verdict,witness:final.witness,valid:final.valid,reason:final.reason,work,phases,route,prefix:detail(prefix),second:second?detail(second):null};
 }
 return {staged};
})(solve);
