"use strict";
const fs=require("node:fs");const path=require("node:path");const {solve}=require("../../solver/core.cjs");const {live,audit}=require("../../solver/frontier.cjs");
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
  let seed=20261210;
  function rng(k){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*k/4294967296);}
  function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rng(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
  const fixtures=[];
  function add(id,cohort,n,clauses,pins,known=null,basis=null,planted=null){
    const f={id,cohort,n,clauses,pins,expected:known,basis,planted};
    if(planted&&!literal(f,planted))throw Error("invalid planted witness "+id);
    if(n<=14){const x=brute(f);if(known!==null&&known!==x)throw Error("fixture mismatch "+id);f.expected=x;f.basis="independent literal enumeration";}
    fixtures.push(f);
  }
  for(const n of [7,10,12,14,32,64])for(let i=0;i<32;i++){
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
  for(const k of [16,40,112])for(const mode of ["star","chain","fano-star"]){
    let next=1,hub=0,es=[];
    for(let j=0;j<k;j++){
      const neg=mode==="fano-star"&&j===k-1,sz=neg?7:4,vertices=[hub,...Array.from({length:sz-1},()=>next++)];
      for(const e of neg?fano:triples(4))es.push(e.map(v=>vertices[v]));
      if(mode==="chain")hub=vertices[vertices.length-1];
    }
    add(`${mode}:${k}`,"glued",next,es,[],mode==="fano-star"?"NO":"YES",mode==="fano-star"?"contains full Fano":"one-variable gluing of satisfiable K4 blocks");
  }
  for(const k of [20,80,320])for(const neg of [false,true]){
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
    for(let i=0;i<4;i++){x.es.push([hub,x.n,x.n+1]);hub=x.n;x.n+=2;}
    add("compiled:"+id,"compiler",x.n,x.es,[],v,"FB-003 exact compiler equivalence plus freely extendible four-edge tail");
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
const auditFrontier=function auditFrontier(audit){
 const triples=n=>{const out=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++)out.push([i,j,k]);return out;};
 const fano=[[0,1,2],[0,3,4],[0,5,6],[1,3,5],[1,4,6],[2,3,6],[2,4,5]];
 const t=triples(5),fixtures=[];
 for(let m=0;m<1024;m++)fixtures.push({id:"n5:"+m,n:5,clauses:t.filter((_,i)=>m&(1<<i))});
 fixtures.push({id:"fano",n:7,clauses:fano});
 for(let i=0;i<7;i++)fixtures.push({id:"fano-minus-"+i,n:7,clauses:fano.filter((_,j)=>i!==j)});
 const S={formulas:fixtures.length,cases:0,paused:0,terminal:0,cubes:0,pending_siblings:0,max_cubes:0,assignments_checked:0,root_satisfying_assignments:0,overlap:0,missing_solution:0,root_violations:0,bad_cube_pins:0,wrong:0,invalid_witness:0,unknown:0,first_mismatch:null};
 const raw=["formula,pins,threshold,prefix,root_assignments,root_solutions,cubes,overlap,missing,root_violations,bad_cube_pins,expected,verdict,valid,work"];
 for(const x of fixtures)for(const pins of [[],[[0,0],[1,1]]]){
   const f={n:x.n,clauses:x.clauses,pins},roots=pins.length?pins:f.clauses.length?[[f.clauses[0][0],0]]:[];
   const assignments=Array.from({length:2**f.n},(_,i)=>Array.from({length:f.n},(_,j)=>(i>>j)&1));
   const includes=(a,ps)=>ps.every(([v,c])=>a[v]===c);
   const satisfies=a=>f.clauses.every(([u,v,w])=>a[u]!==a[v]||a[v]!==a[w]);
   const expected=assignments.some(a=>includes(a,pins)&&satisfies(a))?"YES":"NO";
   const domain=assignments.filter(a=>includes(a,roots)),sats=domain.filter(satisfies);
   for(const threshold of [40,120,240]){
     const r=audit(f,threshold);S.cases++;
     let overlap=0,missing=0,rootBad=0,cubeBad=0;
     if(r.prefix==="PAUSED"){
       S.paused++;S.cubes+=r.cubes.length;S.pending_siblings+=r.cubes.length-1;S.max_cubes=Math.max(S.max_cubes,r.cubes.length);
       S.assignments_checked+=domain.length;S.root_satisfying_assignments+=sats.length;
       for(const cube of r.cubes){
         const mp=new Map(cube);if(mp.size!==cube.length||cube.some(([v,c])=>v<0||v>=f.n||![0,1].includes(c)))cubeBad++;
         if(!roots.every(([v,c])=>mp.get(v)===c))rootBad++;
       }
       for(const a of domain){const hits=r.cubes.filter(c=>includes(a,c)).length;if(hits>1)overlap++;if(satisfies(a)&&hits!==1)missing++;}
     }else S.terminal++;
     const out=r.result,wrong=out.verdict!==expected,invalid=out.verdict==="YES"&&(!out.valid||!includes(out.witness,pins)||!satisfies(out.witness));
     S.overlap+=overlap;S.missing_solution+=missing;S.root_violations+=rootBad;S.bad_cube_pins+=cubeBad;S.wrong+=+wrong;S.invalid_witness+=+invalid;S.unknown+=+(out.verdict==="UNKNOWN");
     if(!S.first_mismatch&&(overlap||missing||rootBad||cubeBad||wrong||invalid||JSON.stringify(r.root)!==JSON.stringify(roots)))S.first_mismatch={id:x.id,pins,threshold,expected,overlap,missing,rootBad,cubeBad,r};
     raw.push([x.id,pins.length,threshold,r.prefix,domain.length,sats.length,r.cubes.length,overlap,missing,rootBad,cubeBad,expected,out.verdict,out.valid??"",r.work].join(","));
   }
 }
 return {summary:S,raw:raw.join("\n")+"\n"};
};
const benchmark=function benchmark(solve,live,fixtures){
 const CAP=120000,arms=["A","B","U","RB","TA","TB"];
 const valid=(f,a)=>Array.isArray(a)&&a.length===f.n&&a.every(x=>x===0||x===1)&&f.clauses.every(([x,y,z])=>a[x]!==a[y]||a[y]!==a[z])&&f.pins.every(([v,c])=>a[v]===c);
 const init=()=>({YES:0,NO:0,UNKNOWN:0,work:0,known_resolved:0,wrong:0,invalid:0,phases:{},paused:0,prefix_resolved:0,prefix_capped:0,prefix_work:0,overshoot:0,max_overshoot:0,max_depth:0,cubes:0,export_work:0,max_cubes:0,cube_pins:0,dispatches:0,dispatch_verdicts:{YES:0,NO:0,UNKNOWN:0},restart_work:0});
 const pairs=[];for(let i=0;i<arms.length;i++)for(let j=i+1;j<arms.length;j++)pairs.push([arms[i],arms[j]]);
 function group(){return {cases:0,known:0,arms:Object.fromEntries(arms.map(a=>[a,init()])),pairs:Object.fromEntries(pairs.map(([a,b])=>[a+"-"+b,{both:0,agree:0,disagree:0,first_only:0,second_only:0,both_unknown:0,first_cheaper:0,second_cheaper:0,ties:0,first_work:0,second_work:0,ratios:[],first_only_ids:[],second_only_ids:[]}]))};}
 const S={...group(),literal_refs:0,unreferenced:0,cohorts:{},first_mismatch:null,cap:CAP,solver_invocations:0,prefix_agreement:0};
 const rows=[];
 function tally(g,f,rr){
   g.cases++;g.known+=+(f.expected!==null);
   for(const r of rr){
     const x=g.arms[r.arm];x[r.verdict]++;x.work+=r.work;
     if(f.expected!==null&&r.verdict!=="UNKNOWN"){x.known_resolved++;x.wrong+=+(f.expected!==r.verdict);}
     if(r.verdict==="YES")x.invalid+=+(!r.valid||!valid(f,r.witness));
     for(const [k,v] of Object.entries(r.phases))x.phases[k]=(x.phases[k]??0)+v;
     if(["U","RB","TA","TB"].includes(r.arm)){
       if(!r.prefix)x.prefix_capped++;
       else{x.paused+=+(r.prefix.verdict==="PAUSED");x.prefix_resolved+=+(r.prefix.verdict!=="PAUSED");x.prefix_work+=r.prefix.work;x.overshoot+=r.prefix.overshoot;x.max_overshoot=Math.max(x.max_overshoot,r.prefix.overshoot);x.max_depth=Math.max(x.max_depth,r.prefix.depth);}
       x.cubes+=r.cubeSizes.length;x.max_cubes=Math.max(x.max_cubes,r.cubeSizes.length);x.cube_pins+=r.cubeSizes.reduce((a,b)=>a+b,0);x.export_work+=r.exportWork;
       for(const d of r.dispatches){x.dispatches++;x.dispatch_verdicts[d.verdict]++;}
       if(r.restart)x.restart_work+=r.restart.work;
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
   const rr=arms.map(a=>["A","B"].includes(a)?solve(input,a,CAP):live(input,a,CAP));
   S.solver_invocations+=rr.reduce((s,r)=>s+1+(r.dispatches?.length??0)+(r.restart?1:0),0);
   const pr=rr.slice(2).map(r=>JSON.stringify(r.prefix)),same=pr.every(p=>p===pr[0]);S.prefix_agreement+=+same;
   for(const r of rr){
     const bad=r.work>CAP||r.work!==Object.values(r.phases).reduce((a,b)=>a+b,0)||(r.verdict==="YES"&&(!r.valid||!valid(f,r.witness)))||(f.expected!==null&&r.verdict!=="UNKNOWN"&&r.verdict!==f.expected);
     if(bad&&!S.first_mismatch)S.first_mismatch={id:f.id,expected:f.expected,result:r};
   }
   const decisions=new Set(rr.filter(r=>r.verdict!=="UNKNOWN").map(r=>r.verdict));
   if((decisions.size>1||!same)&&!S.first_mismatch)S.first_mismatch={id:f.id,verdicts:rr.map(r=>[r.arm,r.verdict]),prefix:pr};
   tally(S,f,rr);tally(S.cohorts[f.cohort]??=group(),f,rr);
   rows.push({id:f.id,results:rr});
 }
 function finish(g){for(const p of Object.values(g.pairs)){p.ratios.sort((a,b)=>a-b);const n=p.ratios.length;p.median_second_over_first=n?(p.ratios[Math.floor((n-1)/2)]+p.ratios[Math.floor(n/2)])/2:null;p.total_second_over_first=p.first_work?p.second_work/p.first_work:null;delete p.ratios;}}
 finish(S);for(const g of Object.values(S.cohorts))finish(g);
 return {summary:S,fixtures:fixtures.map(f=>JSON.stringify(f)).join("\n")+"\n",raw:rows.map(r=>JSON.stringify(r)).join("\n")+"\n"};
};
const a=auditFrontier(audit),r=benchmark(solve,live,buildFixtures());const out=JSON.stringify({audit:a.summary,benchmark:r.summary},null,2)+"\n";
if(process.argv.includes("--check")){for(const [f,v] of [["SUMMARY.json",out],["FIXTURES.jsonl",r.fixtures],["RAW.jsonl",r.raw],["AUDIT.csv",a.raw]])if(fs.readFileSync(path.join(__dirname,f),"utf8")!==v)throw Error("replay mismatch "+f);console.log("Replay matched all four files.");}else console.log(out);
if(a.summary.first_mismatch||r.summary.first_mismatch)process.exitCode=1;
