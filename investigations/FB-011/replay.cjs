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
  let seed=20261208;
  function rng(k){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*k/4294967296);}
  function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rng(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
  const fixtures=[];
  function add(id,cohort,n,clauses,pins,known=null,basis=null,planted=null){
    const f={id,cohort,n,clauses,pins,expected:known,basis,planted};
    if(planted&&!literal(f,planted))throw Error("invalid planted witness "+id);
    if(n<=14){const x=brute(f);if(known!==null&&known!==x)throw Error("fixture mismatch "+id);f.expected=x;f.basis="independent literal enumeration";}
    fixtures.push(f);
  }
  for(const n of [8,10,12,14,24,48])for(let i=0;i<32;i++){
    const d=[.75,1,1.5,2][i%4],m=Math.floor(n*d),planted=Math.floor(i/4)%2===1,pinCount=Math.floor(i/8)%4;
    const a=Array.from({length:n},(_,v)=>v%2),es=[],seen=new Set();
    while(es.length<m){
      const e=[rng(n),rng(n),rng(n)].sort((a,b)=>a-b);
      if(new Set(e).size!==3||(planted&&a[e[0]]===a[e[1]]&&a[e[1]]===a[e[2]]))continue;
      const key=e.join(",");if(seen.has(key))continue;seen.add(key);es.push(e);
    }
    const pins=shuffle(Array.from({length:n},(_,v)=>v)).slice(0,pinCount).map(v=>[v,planted?a[v]:rng(2)]).sort((a,b)=>a[0]-b[0]);
    add(`random:${n}:${i}`,n<=14?"random-small":"random-medium",n,es,pins,planted?"YES":null,planted?"verified planted witness":null,planted?a:null);
  }
  for(const k of [8,32,128])for(const mode of ["star","chain","fano-star"]){
    let next=1,hub=0,es=[];
    for(let j=0;j<k;j++){
      const neg=mode==="fano-star"&&j===k-1,sz=neg?7:4,vertices=[hub,...Array.from({length:sz-1},()=>next++)];
      for(const e of neg?fano:triples(4))es.push(e.map(v=>vertices[v]));
      if(mode==="chain")hub=vertices[vertices.length-1];
    }
    add(`${mode}:${k}`,"glued",next,es,[],mode==="fano-star"?"NO":"YES",mode==="fano-star"?"contains full Fano":"one-variable gluing of satisfiable K4 blocks");
  }
  for(const k of [12,64,256])for(const neg of [false,true]){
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
    const x=compile(n,es);add("compiled:"+id,"compiler",x.n,x.es,[],v,"FB-003 exact compiler equivalence");
  }
  return fixtures;
};
const evaluate=function evaluate(solve,fixtures){
  const CAP=120000;
  const literal=(f,a)=>Array.isArray(a)&&a.length===f.n&&a.every(x=>x===0||x===1)&&f.clauses.every(([x,y,z])=>a[x]!==a[y]||a[y]!==a[z])&&f.pins.every(([v,c])=>a[v]===c);
  const arms=["A","B","C"],S={fixtures:fixtures.length,known:0,independent_literal:0,known_planted:0,unknown_reference:0,arms:{},paired:{},cohorts:{},first_mismatch:null};
  const zero=()=>({YES:0,NO:0,UNKNOWN:0,work:0,known_resolved:0,known_wrong:0,invalid_witness:0,phases:{},stats:{}});
  for(const a of arms)S.arms[a]=zero();
  function addStats(o,r,f){
    o[r.verdict]++;o.work+=r.work;
    if(f.expected!==null&&r.verdict!=="UNKNOWN"){o.known_resolved++;o.known_wrong+=+(f.expected!==r.verdict);}
    if(r.verdict==="YES")o.invalid_witness+=+(!r.valid||!literal(f,r.witness));
    for(const [k,v] of Object.entries(r.phases))o.phases[k]=(o.phases[k]||0)+v;
    for(const [k,v] of Object.entries(r.stats))o.stats[k]=(o.stats[k]||0)+v;
  }
  const pairs=[["A","B"],["B","C"],["A","C"]];
  function initPairs(o){for(const [a,b] of pairs)o[a+"-"+b]={both_resolved:0,agree:0,first_only:0,second_only:0,both_unknown:0,second_less_work:0,first_less_work:0,ties:0,first_work:0,second_work:0,ratios:[],disagreements:0};}
  initPairs(S.paired);
  function compare(o,r,t){
    const a=r.verdict!=="UNKNOWN",b=t.verdict!=="UNKNOWN";
    if(a&&b){
      o.both_resolved++;o.agree+=+(r.verdict===t.verdict);o.disagreements+=+(r.verdict!==t.verdict);
      o.second_less_work+=+(t.work<r.work);o.first_less_work+=+(r.work<t.work);o.ties+=+(r.work===t.work);o.first_work+=r.work;o.second_work+=t.work;o.ratios.push(t.work/Math.max(1,r.work));
    }else if(a)o.first_only++;else if(b)o.second_only++;else o.both_unknown++;
  }
  const rows=[];
  for(const f of fixtures){
    if(f.expected!==null)S.known++;else S.unknown_reference++;
    if(f.basis==="independent literal enumeration")S.independent_literal++;
    if(f.planted)S.known_planted++;
    const co=S.cohorts[f.cohort]??={cases:0,known:0,arms:Object.fromEntries(arms.map(a=>[a,zero()])),paired:{}};
    if(!Object.keys(co.paired).length)initPairs(co.paired);
    co.cases++;co.known+=+(f.expected!==null);
    const rr=arms.map(a=>solve({n:f.n,clauses:f.clauses,pins:f.pins},a,CAP)),by=Object.fromEntries(rr.map(r=>[r.arm,r]));
    for(const r of rr){
      addStats(S.arms[r.arm],r,f);addStats(co.arms[r.arm],r,f);
      const bad=(f.expected!==null&&r.verdict!=="UNKNOWN"&&r.verdict!==f.expected)||(r.verdict==="YES"&&(!r.valid||!literal(f,r.witness)))||r.work>CAP||r.work!==Object.values(r.phases).reduce((a,b)=>a+b,0);
      if(bad&&!S.first_mismatch)S.first_mismatch={id:f.id,expected:f.expected,result:r};
    }
    for(const [a,b] of pairs){const k=a+"-"+b;compare(S.paired[k],by[a],by[b]);compare(co.paired[k],by[a],by[b]);if(by[a].verdict!=="UNKNOWN"&&by[b].verdict!=="UNKNOWN"&&by[a].verdict!==by[b].verdict&&!S.first_mismatch)S.first_mismatch={id:f.id,a:by[a],b:by[b]};}
    rows.push({id:f.id,results:rr});
  }
  function finishPairs(o){for(const v of Object.values(o)){v.ratios.sort((a,b)=>a-b);const n=v.ratios.length;v.median_second_over_first=n?(v.ratios[Math.floor((n-1)/2)]+v.ratios[Math.floor(n/2)])/2:null;delete v.ratios;v.total_second_over_first=v.first_work?v.second_work/v.first_work:null;}}
  finishPairs(S.paired);for(const co of Object.values(S.cohorts))finishPairs(co.paired);
  return {summary:S,fixtures:fixtures.map(f=>JSON.stringify(f)).join("\n")+"\n",raw:rows.map(r=>JSON.stringify(r)).join("\n")+"\n"};
};
const r=evaluate(solve,buildFixtures());const out=JSON.stringify(r.summary,null,2)+"\n";
if(process.argv.includes("--check")){for(const [f,v] of [["SUMMARY.json",out],["FIXTURES.jsonl",r.fixtures],["RAW.jsonl",r.raw]])if(fs.readFileSync(path.join(__dirname,f),"utf8")!==v)throw Error("replay mismatch "+f);console.log("Replay matched all three files.");}else console.log(out);
if(r.summary.first_mismatch)process.exitCode=1;
