"use strict";
const fs=require("node:fs");const path=require("node:path");const {solve}=require("../../solver/core.cjs");
const buildFixtures=function buildFixtures(){
  const fano=[[0,1,2],[0,3,4],[0,5,6],[1,3,5],[1,4,6],[2,3,6],[2,4,5]];
  const triples=n=>{const es=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++)es.push([i,j,k]);return es;};
  const literal=(f,a)=>a.length===f.n&&a.every(x=>x===0||x===1)&&f.clauses.every(([x,y,z])=>a[x]!==a[y]||a[y]!==a[z])&&f.pins.every(([v,c])=>a[v]===c);
  function brute(f){
    if(f.n>14)throw Error("oracle size");
    const es=f.clauses.map(e=>e.reduce((m,v)=>m|(1<<v),0));
    let mask=0,want=0;for(const [v,c] of f.pins){mask|=1<<v;want|=c<<v;}
    for(let m=0;m<2**f.n;m++){if((m&mask)!==want)continue;if(es.every(e=>(m&e)!==0&&(m&e)!==e))return "YES";}
    return "NO";
  }
  let seed=20261209;
  function rng(k){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*k/4294967296);}
  function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rng(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
  const fixtures=[];
  function add(id,cohort,n,clauses,pins,known=null,basis=null,planted=null){
    const f={id,cohort,n,clauses,pins,expected:known,basis,planted};
    if(planted&&!literal(f,planted))throw Error("invalid planted witness "+id);
    if(n<=14){const x=brute(f);if(known!==null&&known!==x)throw Error("fixture mismatch "+id);f.expected=x;f.basis="independent literal enumeration";}
    fixtures.push(f);
  }
  for(const n of [9,11,13,14,30,60])for(let i=0;i<32;i++){
    const d=(n<=14?[.75,1,1.5,2]:[1,1.5,2,2.5])[i%4],m=Math.floor(n*d),planted=Math.floor(i/4)%2===1,pinCount=Math.floor(i/8)%4;
    const a=Array.from({length:n},(_,v)=>v%2),es=[],seen=new Set();
    while(es.length<m){
      const e=[rng(n),rng(n),rng(n)].sort((a,b)=>a-b);
      if(new Set(e).size!==3||(planted&&a[e[0]]===a[e[1]]&&a[e[1]]===a[e[2]]))continue;
      const key=e.join(",");if(seen.has(key))continue;seen.add(key);es.push(e);
    }
    const pins=shuffle(Array.from({length:n},(_,v)=>v)).slice(0,pinCount).map(v=>[v,planted?a[v]:rng(2)]).sort((a,b)=>a[0]-b[0]);
    add(`random:${n}:${i}`,n<=14?"random-small":"random-medium",n,es,pins,planted?"YES":null,planted?"verified planted witness":null,planted?a:null);
  }
  for(const k of [12,48,96])for(const mode of ["star","chain","fano-star"]){
    let next=1,hub=0,es=[];
    for(let j=0;j<k;j++){
      const neg=mode==="fano-star"&&j===k-1,sz=neg?7:4,vertices=[hub,...Array.from({length:sz-1},()=>next++)];
      for(const e of neg?fano:triples(4))es.push(e.map(v=>vertices[v]));
      if(mode==="chain")hub=vertices[vertices.length-1];
    }
    add(`${mode}:${k}`,"glued",next,es,[],mode==="fano-star"?"NO":"YES",mode==="fano-star"?"contains full Fano":"one-variable gluing of satisfiable K4 blocks");
  }
  for(const k of [18,96,384])for(const neg of [false,true]){
    const off=neg?7:0,n=k+off,ring=Array.from({length:k},(_,i)=>[off+i,off+(i+1)%k,off+(i+2)%k]);
    const es=neg?fano.concat(ring,[[0,7,8]]):ring.concat([[0,2,3]]);
    add(`${neg?"fano-ring":"ring"}:${k}`,"ring",n,es,[],neg?"NO":"YES",neg?"contains full Fano":"verified alternating ring",neg?null:Array.from({length:n},(_,i)=>i%2));
  }
  const eq=fano.slice(1),neq=eq.concat([[0,1,3]]);
  add("fano","portal",7,fano,[],"NO","full Fano");
  for(let m=0;m<4;m++){
    const p0=(m>>1)&1,p1=m&1;
    add(`eq:${p0}${p1}`,"portal",7,eq,[[0,p0],[1,p1]],p0===p1?"YES":"NO","FB-003 equality relation");
    add(`neq:${p0}${p1}`,"portal",7,neq,[[0,p0],[3,p1]],p0!==p1?"YES":"NO","FB-008 inequality relation");
  }
  const map=[0,7,8,1,9,10,11];
  add("two-portal-conflict","portal",12,eq.concat(neq.map(e=>e.map(v=>map[v]))),[],"NO","opposite projected parity");
  function compile(n,es){
    let next=0;const occ=Array.from({length:n},()=>[]),out=es.map(e=>e.map(v=>{const u=next++;occ[v].push(u);return u;}));
    function attach(term){const map=term.concat(Array.from({length:4},()=>next++));for(const e of eq)out.push(e.map(v=>map[v]));}
    for(const o of occ){const r=o.length;if(r<2)continue;if(r===2){attach([o[0],o[1],next++]);continue;}if(r===3){attach(o.slice());continue;}
      const con=Array.from({length:r-3},()=>next++),k=r-2;
      for(let i=0;i<k;i++)attach(i===0?[o[0],o[1],con[0]]:i===k-1?[con[i-1],o[r-2],o[r-1]]:[con[i-1],o[i+1],con[i]]);
    }return {n:next,es:out};
  }
  const all5=triples(5),sat5=all5.filter(e=>e.some(x=>x<3)&&e.some(x=>x>=3));
  for(const [id,n,es,v] of [["fano",7,fano,"NO"],["eq",7,eq,"YES"],["all5",5,all5,"NO"],["cross5",5,sat5,"YES"]]){
    const x=compile(n,es);let hub=0;
    for(let i=0;i<3;i++){x.es.push([hub,x.n,x.n+1]);hub=x.n;x.n+=2;}
    add("compiled:"+id,"compiler",x.n,x.es,[],v,"FB-003 exact compiler equivalence plus freely extendible three-edge tail");
  }
  for(const f of fixtures){
    if(f.cohort.startsWith("random-"))continue;
    const perm=shuffle(Array.from({length:f.n},(_,i)=>i));
    f.clauses=shuffle(f.clauses.map(e=>shuffle(e.map(v=>perm[v]))));
    f.pins=f.pins.map(([v,c])=>[perm[v],c]).sort((a,b)=>a[0]-b[0]);
    if(f.planted){const a=Array(f.n);for(let v=0;v<f.n;v++)a[perm[v]]=f.planted[v];f.planted=a;if(!literal(f,a))throw Error("relabel witness "+f.id);}
    if(f.n<=14&&brute(f)!==f.expected)throw Error("relabel oracle "+f.id);
  }
  return fixtures;
};
const makePolicy=function makePolicy(solve){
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
};
const evaluate=function evaluate(solve,staged,fixtures){
 const CAP=120000,arms=["A","B","C","R","PB","PC","G"];
 const valid=(f,a)=>Array.isArray(a)&&a.length===f.n&&a.every(x=>x===0||x===1)&&f.clauses.every(([x,y,z])=>a[x]!==a[y]||a[y]!==a[z])&&f.pins.every(([v,c])=>a[v]===c);
 const init=()=>({YES:0,NO:0,UNKNOWN:0,work:0,known_resolved:0,wrong:0,invalid:0,phases:{},prefix_resolved:0,prefix_unknown:0,routes:{},second_work:0,prefix_work:0,overhead:0});
 const pairs=[];for(let i=0;i<arms.length;i++)for(let j=i+1;j<arms.length;j++)pairs.push([arms[i],arms[j]]);
 function initPairs(){return Object.fromEntries(pairs.map(([a,b])=>[a+"-"+b,{both:0,agree:0,disagree:0,first_only:0,second_only:0,both_unknown:0,first_cheaper:0,second_cheaper:0,ties:0,first_work:0,second_work:0,ratios:[],first_only_ids:[],second_only_ids:[]}]));}
 function group(){return {cases:0,known:0,arms:Object.fromEntries(arms.map(a=>[a,init()])),pairs:initPairs()};}
 const S={...group(),literal_refs:0,unreferenced:0,cohorts:{},first_mismatch:null,cap:CAP,solver_runs:0};
 const rows=[];
 function tally(g,f,rr){
   g.cases++;g.known+=+(f.expected!==null);
   for(const r of rr){
     const x=g.arms[r.arm];x[r.verdict]++;x.work+=r.work;
     if(f.expected!==null&&r.verdict!=="UNKNOWN"){x.known_resolved++;x.wrong+=+(f.expected!==r.verdict);}
     if(r.verdict==="YES")x.invalid+=+(!r.valid||!valid(f,r.witness));
     for(const [k,v] of Object.entries(r.phases))x.phases[k]=(x.phases[k]??0)+v;
     if(r.prefix){
       x.prefix_resolved+=+(r.prefix.verdict!=="UNKNOWN");x.prefix_unknown+=+(r.prefix.verdict==="UNKNOWN");
       x.prefix_work+=r.prefix.work;x.overhead+=r.phases.scheduler;
       if(r.second){x.second_work+=r.second.work;const y=x.routes[r.route]??={cases:0,YES:0,NO:0,UNKNOWN:0,work:0};y.cases++;y[r.second.verdict]++;y.work+=r.second.work;}
     }
   }
   const by=Object.fromEntries(rr.map(r=>[r.arm,r]));
   for(const [a,b] of pairs){
     const p=g.pairs[a+"-"+b],x=by[a],y=by[b],u=x.verdict!=="UNKNOWN",v=y.verdict!=="UNKNOWN";
     if(u&&v){p.both++;p.agree+=+(x.verdict===y.verdict);p.disagree+=+(x.verdict!==y.verdict);p.first_cheaper+=+(x.work<y.work);p.second_cheaper+=+(y.work<x.work);p.ties+=+(x.work===y.work);p.first_work+=x.work;p.second_work+=y.work;p.ratios.push(y.work/Math.max(1,x.work));}
     else if(u){p.first_only++;p.first_only_ids.push(f.id);}
     else if(v){p.second_only++;p.second_only_ids.push(f.id);}
     else p.both_unknown++;
   }
 }
 for(const f of fixtures){
   S.literal_refs+=+(f.basis==="independent literal enumeration");S.unreferenced+=+(f.expected===null);
   const input={n:f.n,clauses:f.clauses,pins:f.pins};
   const rr=arms.map(a=>a.length===1&&["A","B","C"].includes(a)?solve(input,a,CAP):staged(input,a,CAP));
   S.solver_runs+=rr.reduce((s,r)=>s+(r.prefix?(r.second?2:1):1),0);
   for(const r of rr){
     const bad=r.work>CAP||r.work!==Object.values(r.phases).reduce((a,b)=>a+b,0)||(r.verdict==="YES"&&(!r.valid||!valid(f,r.witness)))||(f.expected!==null&&r.verdict!=="UNKNOWN"&&r.verdict!==f.expected);
     if(bad&&!S.first_mismatch)S.first_mismatch={id:f.id,expected:f.expected,result:r};
   }
   const decisions=new Set(rr.filter(r=>r.verdict!=="UNKNOWN").map(r=>r.verdict));
   if(decisions.size>1&&!S.first_mismatch)S.first_mismatch={id:f.id,verdicts:rr.map(r=>[r.arm,r.verdict])};
   tally(S,f,rr);tally(S.cohorts[f.cohort]??=group(),f,rr);
   rows.push({id:f.id,results:rr});
 }
 function finish(g){for(const p of Object.values(g.pairs)){p.ratios.sort((a,b)=>a-b);const n=p.ratios.length;p.median_second_over_first=n?(p.ratios[Math.floor((n-1)/2)]+p.ratios[Math.floor(n/2)])/2:null;p.total_second_over_first=p.first_work?p.second_work/p.first_work:null;delete p.ratios;}}
 finish(S);for(const g of Object.values(S.cohorts))finish(g);
 return {summary:S,fixtures:fixtures.map(f=>JSON.stringify(f)).join("\n")+"\n",raw:rows.map(r=>JSON.stringify(r)).join("\n")+"\n"};
};
const {staged}=makePolicy(solve);const r=evaluate(solve,staged,buildFixtures());const out=JSON.stringify(r.summary,null,2)+"\n";
if(process.argv.includes("--check")){for(const [f,v] of [["SUMMARY.json",out],["FIXTURES.jsonl",r.fixtures],["RAW.jsonl",r.raw]])if(fs.readFileSync(path.join(__dirname,f),"utf8")!==v)throw Error("replay mismatch "+f);console.log("Replay matched all three files.");}else console.log(out);
if(r.summary.first_mismatch)process.exitCode=1;
