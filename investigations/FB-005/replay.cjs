// Node.js, no dependencies. Finite even-cycle search; not RST implementation.
const fs=require('node:fs');const path=require('node:path');
const run=function run(){
 const fano=[[0,1,2],[0,3,4],[0,5,6],[1,3,5],[1,4,6],[2,3,6],[2,4,5]];
 const triples=n=>{const es=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++)es.push([i,j,k]);return es};
 const valid=(es,a)=>es.every(e=>a[e[0]]!==a[e[1]]||a[e[1]]!==a[e[2]]);
 function brute(n,es){for(let m=0;m<2**n;m++){let a=Array.from({length:n},(_,i)=>(m>>i)&1);if(valid(es,a))return a;}return null;}
 function match(n,es){
  const occ=Array(n).fill(-1),owners=Array(es.length).fill(-1);
  function visit(i,seen){
   for(const v of es[i]){if(seen.has(v))continue;seen.add(v);if(occ[v]===-1||visit(occ[v],seen)){occ[v]=i;owners[i]=v;return true;}}
   return false;
  }
  let size=0;for(let i=0;i<es.length;i++)if(visit(i,new Set()))size++;
  return {size,occ,owners};
 }
 function closure(n,es,M){
  const C=new Set(),U=new Set(),q=[];
  for(let i=0;i<es.length;i++)if(M.owners[i]<0){C.add(i);q.push(i);}
  for(let i=0;i<q.length;i++)for(const v of es[q[i]])if(!U.has(v)){
   U.add(v);const c=M.occ[v];if(c>=0&&!C.has(c)){C.add(c);q.push(c);}
  }
  const u=[...U].sort((a,b)=>a-b),c=[...C].sort((a,b)=>a-b);
  const invariant=c.length-u.length===es.length-M.size&&u.every(v=>M.occ[v]>=0&&C.has(M.occ[v]))&&c.every(i=>es[i].every(v=>U.has(v)))&&es.every((_,i)=>C.has(i)||(M.owners[i]>=0&&!U.has(M.owners[i])));
  return {C,U,u,c,invariant};
 }
 function exterior(n,es,M,K){
  const a=Array.from({length:n},()=>[]),rev=Array.from({length:n},()=>[]);
  es.forEach((e,i)=>{if(K.C.has(i))return;const u=M.owners[i];for(const v of e)if(v!==u){a[u].push(v);rev[v].push(u);}});
  const visited=new Set(),order=[];
  function dfs(v){if(visited.has(v))return;visited.add(v);for(const w of a[v])dfs(w);order.push(v);}
  for(let i=0;i<n;i++)dfs(i);
  const comp=Array(n).fill(-1),scc=[];
  function back(v,k){if(comp[v]>=0)return;comp[v]=k;scc[k].push(v);for(const w of rev[v])back(w,k);}
  for(let i=order.length-1;i>=0;i--){const v=order[i];if(comp[v]<0){scc.push([]);back(v,scc.length-1);}}
  const terminal=scc.filter(vs=>vs.every(u=>a[u].every(v=>comp[v]===comp[u])));
  function evenCycle(vs){
   const allowed=new Set(vs);
   for(const s of vs){const path=[s],seen=new Set(path);
    function dfs(u){for(const v of a[u])if(allowed.has(v)){if(v===s){if(path.length>=2&&path.length%2===0)return path.slice();}else if(v>=s&&!seen.has(v)){seen.add(v);path.push(v);const r=dfs(v);if(r)return r;path.pop();seen.delete(v);}}return null;}
    const r=dfs(s);if(r)return r;
   }return null;
  }
  const sinks=[],cycles=[];
  for(const vs of terminal){if(vs.length===1&&a[vs[0]].length===0){sinks.push(vs[0]);continue;}const c=evenCycle(vs);if(!c)return {accepted:false};cycles.push(c);}
  function extend(coreColors){
   const color=Array(n).fill(-1),q=[];
   for(let i=0;i<K.u.length;i++)color[K.u[i]]=coreColors[i];
   for(const v of sinks){if(color[v]<0)color[v]=0;q.push(v);}
   for(const c of cycles)c.forEach((v,i)=>{color[v]=i%2;q.push(v);});
   for(let i=0;i<q.length;i++)for(const u of rev[q[i]])if(color[u]<0){color[u]=1-color[q[i]];q.push(u);}
   return color.every(x=>x>=0)&&valid(es,color)&&K.u.every((v,i)=>color[v]===coreColors[i]);
  }
  return {accepted:true,extend,sinks:sinks.length,cycles:cycles.length};
 }
 const all5=triples(5),sat5=all5.filter(e=>e.some(x=>x<3)&&e.some(x=>x>=3)),cases=[];
 for(let m=0;m<1024;m++)cases.push({id:`5:${m}`,n:5,edges:all5.filter((_,i)=>m&(1<<i)),family:"five"});
 cases.push({id:"fano",n:7,edges:fano,family:"fano"});
 for(let i=0;i<7;i++)cases.push({id:`fano-minus-${i}`,n:7,edges:fano.filter((_,j)=>i!==j),family:"fano"});
 cases.push({id:"fano-attached",n:9,edges:fano.concat([[0,7,8]]),family:"fano"});
 for(const [name,base,expect] of [["unsat",all5,false],["sat",sat5,true]])for(const k of [0,1,2,4,8,16,32,64]){
  let n=5,v=0,edges=base.slice();for(let i=0;i<k;i++){edges.push([v,n,n+1]);v=n;n+=2;}cases.push({id:`tail-${name}:${k}`,n,edges,family:"tail",expected:expect,tail:k});
 }
 const S={fixtures:cases.length,small_exact_cases:0,small_agreement:0,large_tail_cases:0,large_expected_agreement:0,closure_pass:0,core_colorings_lifted:0,core_lift_invalid:0,empty_core_cases:0,nonempty_core_cases:0,nonempty_core_yes:0,nonempty_core_no:0,exterior_rejections:0,max_core:0,max_total_vertices:0,tail_rows:[],first_mismatch:null};
 const raw=["case,n,m,matched,deficiency,core_vertices,core_clauses,exterior_accepts,core_valid_colorings,lifted,verdict,literal_or_expected,closure_pass"];
 for(const f of cases){
  const M=match(f.n,f.edges),K=closure(f.n,f.edges,M),outside=exterior(f.n,f.edges,M,K);
  S.closure_pass+=+K.invariant;S.max_core=Math.max(S.max_core,K.u.length);S.max_total_vertices=Math.max(S.max_total_vertices,f.n);
  if(!K.u.length)S.empty_core_cases++;else S.nonempty_core_cases++;
  if(!outside.accepted)S.exterior_rejections++;
  const index=new Map(K.u.map((v,i)=>[v,i])),core=K.c.map(i=>f.edges[i].map(v=>index.get(v)));
  let count=0,lifted=0;
  if(K.u.length>20)throw Error("frozen fixtures unexpectedly large core");
  for(let m=0;m<2**K.u.length;m++){
   const a=Array.from({length:K.u.length},(_,i)=>(m>>i)&1);if(!valid(core,a))continue;count++;
   if(outside.accepted){if(outside.extend(a))lifted++;else S.core_lift_invalid++;}
  }
  S.core_colorings_lifted+=lifted;
  const verdict=count>0&&outside.accepted;
  if(K.u.length){if(verdict)S.nonempty_core_yes++;else S.nonempty_core_no++;}
  const exact=f.n<=12?!!brute(f.n,f.edges):f.expected;
  if(f.n<=12){S.small_exact_cases++;S.small_agreement+=+(exact===verdict);}else{S.large_tail_cases++;S.large_expected_agreement+=+(exact===verdict);}
  const ok=K.invariant&&exact===verdict&&(!outside.accepted||count===lifted)&&(f.family!=="tail"||K.u.length===5&&verdict===f.expected);
  if(!ok&&!S.first_mismatch)S.first_mismatch={id:f.id,verdict,exact,core:K.u,count,lifted,closure:K.invariant};
  if(f.family==="tail")S.tail_rows.push({id:f.id,vertices:f.n,clauses:f.edges.length,core_vertices:K.u.length,core_clauses:K.c.length,deficiency:f.edges.length-M.size,exterior:outside.accepted,core_colorings:count,lifted,verdict});
  raw.push([f.id,f.n,f.edges.length,M.size,f.edges.length-M.size,K.u.length,K.c.length,+outside.accepted,count,lifted,+verdict,+exact,+K.invariant].join(","));
 }
 return {summary:S,raw:raw.join("\n")+"\n"};
};
const r=run();const out=JSON.stringify(r.summary,null,2)+'\n';
if(process.argv.includes('--check')){for(const [f,v] of [['SUMMARY.json',out],['RAW.csv',r.raw]])if(fs.readFileSync(path.join(__dirname,f),'utf8')!==v)throw Error('replay mismatch '+f);console.log('Replay matched both files.');}else console.log(out);
if(r.summary.first_mismatch)process.exitCode=1;
