"use strict";
const {solve}=require("./core.cjs");
module.exports=(function makeTransfer(solve){
 const STOP={};
 class Budget{
  constructor(cap){this.cap=cap;this.total=0;this.phases={};}
  use(p,k=1){if(!Number.isSafeInteger(k)||k<0)throw Error("bad charge");const q=Math.min(k,Math.max(0,this.cap-this.total));this.total+=q;this.phases[p]=(this.phases[p]||0)+q;if(q!==k)throw STOP;}
  left(){return this.cap-this.total;}
 }
 function verify(f,a,b,pins=f.pins??[]){
  b.use("verify_live",f.n);let ok=a.length===f.n&&a.every(c=>c===0||c===1);
  for(const [x,y,z] of f.clauses){b.use("verify_live",3);if(a[x]===a[y]&&a[y]===a[z])ok=false;}
  for(const [v,c] of pins){b.use("verify_live");if(a[v]!==c)ok=false;}return ok;
 }
 function makeSession(f,cap){
  if(!Number.isSafeInteger(cap)||cap<1)throw Error("invalid cap");
  const b=new Budget(cap),stats={nodes:0,branches:0,forces:0,conflicts:0,framePushes:0,framePops:0,frameSwitches:0,maxDepth:0,checkpoints:0};
  let a,adj,trail,frames,es,rootPins,n,started=false,ready=false,finished=null;
  function assign(v,c){b.use("live_search");if(a[v]>=0)return a[v]===c;a[v]=c;trail.push(v);return true;}
  function undo(p){while(trail.length>p){b.use("live_search");a[trail.pop()]=-1;}}
  function info(e){let z=false,o=false,unknown=0,last=-1;for(const v of e){b.use("live_search");if(a[v]<0){unknown++;last=v;}else if(a[v]===0)z=true;else o=true;}return {sat:z&&o,z,o,unknown,last};}
  function propagate(p){
   for(let q=p;q<trail.length;q++){
    b.use("live_search");
    for(const i of adj[trail[q]]){b.use("live_search");const t=info(es[i]);if(t.sat)continue;if(!t.unknown){stats.conflicts++;return false;}
     if(t.unknown===1&&(t.z||t.o)){stats.forces++;if(!assign(t.last,t.z?1:0)){stats.conflicts++;return false;}}
    }
   }return true;
  }
  function init(){
   if(!f||!Number.isInteger(f.n)||f.n<0||f.n>=1073741824||!Array.isArray(f.clauses)||!Array.isArray(f.pins??[]))throw Error("invalid input");
   n=f.n;es=f.clauses;const pins=f.pins??[],seen=new Set();b.use("prepare_live");
   for(const e of es){b.use("prepare_live",4);if(!Array.isArray(e)||e.length!==3||new Set(e).size!==3||e.some(v=>!Number.isInteger(v)||v<0||v>=n))throw Error("invalid clause");}
   for(const p of pins){b.use("prepare_live",3);if(!Array.isArray(p)||p.length!==2||!Number.isInteger(p[0])||p[0]<0||p[0]>=n||![0,1].includes(p[1])||seen.has(p[0]))throw Error("invalid pins");seen.add(p[0]);}
   b.use("live_search",2*n);a=new Int8Array(n).fill(-1);adj=Array.from({length:n},()=>[]);trail=[];frames=[];
   for(let i=0;i<es.length;i++)for(const v of es[i]){b.use("live_search");adj[v].push(i);}
   rootPins=pins.length?pins:es.length?[[es[0][0],0]]:[];
   for(const [v,c] of rootPins)if(!assign(v,c))return false;
   return propagate(0);
  }
  function advance(){
   while(frames.length){
    b.use("stack");const f=frames.at(-1);undo(f.mark);
    if(f.c===0){
     b.use("stack");f.c=1;stats.frameSwitches++;stats.branches++;
     if(assign(f.v,1)&&propagate(f.mark))return true;
     undo(f.mark);
    }
    b.use("stack");frames.pop();stats.framePops++;
   }return false;
  }
  function node(){
   stats.nodes++;b.use("live_search",n+1);
   const score=new Int32Array(n);let open=false;
   for(const e of es){
    const t=info(e);if(t.sat)continue;
    if(!t.unknown){stats.conflicts++;return {kind:"conflict"};}
    open=true;for(const v of e){b.use("live_search");if(a[v]<0)score[v]++;}
   }
   if(!open){b.use("live_search",n);return {kind:"yes",witness:Array.from(a,x=>x<0?0:x)};}
   let v=-1;
   for(let i=0;i<n;i++){b.use("live_search");if(a[i]<0&&score[i]>0&&(v<0||score[i]>score[v]))v=i;}
   if(v<0)throw Error("open with no branch");
   return {kind:"split",v};
  }
  function run(stopAt=b.cap){
   if(finished)return finished;
   if(!started){started=true;ready=init();if(!ready){finished={verdict:"NO",witness:null};return finished;}}
   for(;;){
    if(!ready){finished={verdict:"NO",witness:null};return finished;}
    b.use("checkpoint");
    if(stopAt<b.cap&&b.total>=stopAt){stats.checkpoints++;return {verdict:"PAUSED",witness:null};}
    ready=false;const r=node();
    if(r.kind==="yes"){finished={verdict:"YES",witness:r.witness};return finished;}
    if(r.kind==="conflict"){ready=advance();continue;}
    const mark=trail.length;
    b.use("stack",3);frames.push({mark,v:r.v,c:0});stats.framePushes++;stats.maxDepth=Math.max(stats.maxDepth,frames.length);stats.branches++;
    ready=assign(r.v,0)&&propagate(mark);if(!ready)ready=advance();
   }
  }
  function exportCubes(){
   if(!started||!ready||finished)throw Error("export requires live propagated node");
   const cubes=[];
   function copy(k){const p=[];b.use("export");for(let i=0;i<k;i++){b.use("export",3);const v=trail[i];p.push([v,a[v]]);}return p;}
   cubes.push(copy(trail.length));
   for(let i=frames.length-1;i>=0;i--){b.use("export");const f=frames[i];if(f.c===0){const p=copy(f.mark);b.use("export",3);p.push([f.v,1]);cubes.push(p);}}
   return cubes;
  }
  return {b,stats,run,exportCubes,root:()=>rootPins??[],depth:()=>frames?.length??0};
 }
 function external(f,arm,b,phase){
  if(b.left()<1)throw STOP;
  const r=solve(f,arm,b.left());
  if(r.work!==Object.values(r.phases).reduce((s,x)=>s+x,0))throw Error("external accounting");
  for(const [k,v] of Object.entries(r.phases))b.use(phase+"_"+k,v);
  return r;
 }
 function dispatch(f,cubes,arm,b,logs){
  for(const pins of cubes){
   b.use("scheduler");b.use("copy_pins",2*pins.length);
   const input={n:f.n,clauses:f.clauses,pins:pins.map(p=>p.slice())};
   const r=external(input,arm,b,"cube_"+arm);
   logs.push({pinCount:pins.length,verdict:r.verdict,work:r.work,valid:r.valid,phases:r.phases,stats:r.stats});
   if(r.verdict==="UNKNOWN")return {verdict:"UNKNOWN",witness:null,valid:null};
   if(r.verdict==="YES")return {verdict:"YES",witness:r.witness,valid:r.valid&&verify(f,r.witness,b,pins)};
  }
  return {verdict:"NO",witness:null,valid:null};
 }
 function live(f,arm,cap=120000,threshold=11999){
  if(!["U","RB","TA","TB"].includes(arm)||!Number.isSafeInteger(threshold)||threshold<1)throw Error("invalid live arm/threshold");
  const s=makeSession(f,cap),b=s.b,logs=[];let prefix=null,cubeSizes=[],exportWork=0,restart=null;
  function finish(r){return {arm,verdict:r.verdict,witness:r.witness,valid:r.valid??null,reason:r.verdict==="UNKNOWN"?"work-cap":"decided",work:b.total,phases:b.phases,stats:s.stats,prefix,cubeSizes,exportWork,dispatches:logs,restart};}
  function checkResult(r){if(r.verdict==="YES")return {...r,valid:verify(f,r.witness,b)};return r;}
  try{
   b.use("scheduler");
   const r=s.run(Math.min(threshold,cap));prefix={verdict:r.verdict,work:b.total,depth:s.depth(),overshoot:r.verdict==="PAUSED"?Math.max(0,b.total-threshold):0};
   b.use("scheduler");
   if(r.verdict!=="PAUSED")return finish(checkResult(r));
   b.use("scheduler",2);
   if(arm==="U")return finish(checkResult(s.run()));
   if(arm==="RB"){
    const rr=external(f,"B",b,"restart_B");
    restart={verdict:rr.verdict,work:rr.work,valid:rr.valid,phases:rr.phases,stats:rr.stats};
    return finish(rr);
   }
   const before=b.total,cubes=s.exportCubes();exportWork=b.total-before;
   b.use("export",cubes.length);exportWork+=cubes.length;cubeSizes=cubes.map(c=>c.length);
   return finish(dispatch(f,cubes,arm==="TA"?"A":"B",b,logs));
  }catch(e){if(e!==STOP)throw e;return finish({verdict:"UNKNOWN",witness:null,valid:null});}
 }
 function audit(f,threshold){
  const s=makeSession(f,120000),r=s.run(threshold);let cubes=[],result=r,logs=[];
  if(r.verdict==="PAUSED"){cubes=s.exportCubes();result=dispatch(f,cubes,"B",s.b,logs);}
  else if(r.verdict==="YES")result={...r,valid:verify(f,r.witness,s.b)};
  return {prefix:r.verdict,root:s.root(),cubes,result,work:s.b.total,stats:s.stats};
 }
 return {live,audit};
})(solve);
