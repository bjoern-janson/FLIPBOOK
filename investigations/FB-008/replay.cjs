// Node.js, no dependencies; finite cycle enumeration, not RST backend.
const fs=require('node:fs');const path=require('node:path');
const run=function run(){
 const fano=[[0,1,2],[0,3,4],[0,5,6],[1,3,5],[1,4,6],[2,3,6],[2,4,5]];
 const triples=n=>{const es=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++)es.push([i,j,k]);return es};
 const valid=(es,a)=>es.every(([x,y,z])=>a[x]!==a[y]||a[y]!==a[z]);
 function brute(n,es,pins=[]){for(let m=0;m<2**n;m++){const a=Array.from({length:n},(_,i)=>(m>>i)&1);if(pins.every(([v,c])=>a[v]===c)&&valid(es,a))return a;}return null;}
 function match(n,es){
  const occ=Array(n).fill(-1),owner=Array(es.length).fill(-1);
  function dfs(i,seen){for(const v of es[i]){if(seen.has(v))continue;seen.add(v);if(occ[v]<0||dfs(occ[v],seen)){occ[v]=i;owner[i]=v;return true;}}return false;}
  let size=0;for(let i=0;i<es.length;i++)size+=+dfs(i,new Set());return {owner,occ,size};
 }
 // Tarjan edge-stack biconnected decomposition on the simple primal graph.
 function blocks(n,es){
  const adj=Array.from({length:n},()=>[]),edge=[],id=new Map();
  const key=(a,b)=>a<b?`${a}:${b}`:`${b}:${a}`;
  for(const e of es)for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){
   const u=e[i],v=e[j],k=key(u,v);if(id.has(k))continue;
   const h=edge.length;id.set(k,h);edge.push([u,v]);adj[u].push([v,h]);adj[v].push([u,h]);
  }
  const time=Array(n).fill(-1),low=Array(n).fill(-1),stack=[],parts=[],edgeBlock=Array(edge.length).fill(-1);
  let tick=0;
  function flush(stop){const B={vs:new Set(),ids:[]};let h;do{h=stack.pop();edgeBlock[h]=parts.length;edge[h].forEach(v=>B.vs.add(v));}while(h!==stop);parts.push(B);}
  function dfs(u,parent){time[u]=low[u]=tick++;for(const [v,h] of adj[u]){if(h===parent)continue;if(time[v]<0){stack.push(h);dfs(v,h);low[u]=Math.min(low[u],low[v]);if(low[v]>=time[u])flush(h);}else if(time[v]<time[u]){stack.push(h);low[u]=Math.min(low[u],time[v]);}}}
  for(let i=0;i<n;i++)if(time[i]<0)dfs(i,-1);
  let ok=stack.length===0;
  es.forEach((e,i)=>{const a=edgeBlock[id.get(key(e[0],e[1]))],b=edgeBlock[id.get(key(e[0],e[2]))],c=edgeBlock[id.get(key(e[1],e[2]))];if(a<0||a!==b||a!==c)ok=false;else parts[a].ids.push(i);});
  const out=parts.filter(b=>b.ids.length).map(b=>({vs:[...b.vs].sort((a,b)=>a-b),ids:b.ids}));
  for(let i=0;i<out.length;i++)for(let j=0;j<i;j++){const v=new Set(out[j].vs);if(out[i].vs.filter(x=>v.has(x)).length>1)ok=false;}
  ok=ok&&out.reduce((s,b)=>s+b.ids.length,0)===es.length;
  return {out,ok};
 }
 function ownerSolve(n,es,M){
  const a=Array.from({length:n},()=>[]),rev=Array.from({length:n},()=>[]);
  es.forEach((e,i)=>{let u=M.owner[i];a[u]=e.filter(v=>v!==u);for(const v of a[u])rev[v].push(u);});
  const seen=new Set(),order=[];function dfs(u){if(seen.has(u))return;seen.add(u);for(const v of a[u])dfs(v);order.push(u);}for(let u=0;u<n;u++)dfs(u);
  const comp=Array(n).fill(-1),scc=[];function back(u,k){if(comp[u]>=0)return;comp[u]=k;scc[k].push(u);for(const v of rev[u])back(v,k);}
  for(let i=order.length-1;i>=0;i--)if(comp[order[i]]<0){scc.push([]);back(order[i],scc.length-1);}
  function cycle(vs){const allow=new Set(vs);for(const s of vs){const path=[s],inPath=new Set(path);function find(u){for(const v of a[u])if(allow.has(v)){if(v===s){if(path.length>=2&&path.length%2===0)return path.slice();}else if(v>=s&&!inPath.has(v)){inPath.add(v);path.push(v);const c=find(v);if(c)return c;path.pop();inPath.delete(v);}}return null;}const c=find(s);if(c)return c;}return null;}
  const color=Array(n).fill(-1),q=[];
  for(const vs of scc){if(vs.some(u=>a[u].some(v=>comp[v]!==comp[u])))continue;if(vs.length===1&&!a[vs[0]].length){color[vs[0]]=0;q.push(vs[0]);continue;}const c=cycle(vs);if(!c)return null;c.forEach((v,i)=>{color[v]=i%2;q.push(v);});}
  for(let p=0;p<q.length;p++)for(const u of rev[q[p]])if(color[u]<0){color[u]=1-color[q[p]];q.push(u);}
  if(color.some(x=>x<0)||!valid(es,color))throw Error("bad owner witness");
  return color;
 }
 function solve(n,es){
  const B=blocks(n,es),whole=match(n,es);let fallback=0,localMatched=0,maxLocal=0,localNegative=0,allLocalMatch=true,local=[];
  for(const b of B.out){const pos=new Map(b.vs.map((v,i)=>[v,i])),ee=b.ids.map(i=>es[i].map(v=>pos.get(v))),M=match(b.vs.length,ee);let color;
   maxLocal=Math.max(maxLocal,b.vs.length);
   if(M.size===ee.length){localMatched++;color=ownerSolve(b.vs.length,ee,M);}else{allLocalMatch=false;fallback++;if(b.vs.length>7)return {decision:"unresolved",partition:B.ok,globalDef:es.length-whole.size,allLocalMatch,fallback,maxLocal,blocks:B.out.length};color=brute(b.vs.length,ee);}
   if(color===null)localNegative++;else if(!valid(ee,color)||!valid(ee,color.map(c=>1-c)))throw Error("bad local witness");local.push({...b,color});
  }
  const meta={partition:B.ok,globalDef:es.length-whole.size,allLocalMatch,localMatched,fallback,maxLocal,blocks:B.out.length,localNegative};
  if(localNegative)return {decision:"no",...meta};
  const membership=Array.from({length:n},()=>[]);local.forEach((b,i)=>b.vs.forEach(v=>membership[v].push(i)));
  const assigned=Array(n).fill(-1),seen=new Set();let liftOk=true;
  function visit(i,portal){if(seen.has(i))return;seen.add(i);const b=local[i];let flip=portal===null?0:assigned[portal]^b.color[b.vs.indexOf(portal)];b.vs.forEach((v,j)=>{const c=b.color[j]^flip;if(assigned[v]>=0&&assigned[v]!==c)liftOk=false;assigned[v]=c;});for(const v of b.vs)for(const j of membership[v])if(!seen.has(j))visit(j,v);}
  for(let i=0;i<local.length;i++)visit(i,null);
  for(let v=0;v<n;v++)if(assigned[v]<0)assigned[v]=0;
  return {decision:"yes",valid:liftOk&&valid(es,assigned),...meta};
 }
 const S={small:0,small_agree:0,small_fallback_cases:0,small_all_matchable:0,small_matchable_despite_global_def:0,partition_checks:0,partition_pass:0,large_cases:0,large_agree:0,large_literal:0,large_matchable_despite_global_def:0,largest_n:0,max_local_glued:0,largest_deficiency:0,positive_lifts:0,invalid_lifts:0,first_mismatch:null,foil:null,glued:[]};
 const raw=["case,n,m,decision,expected,comparison,blocks,max_local,global_deficiency,all_local_matchable,fallback,partition,witness_valid"];
 function check(ok,x){if(!ok&&!S.first_mismatch)S.first_mismatch=x;}
 function record(f){
  const r=solve(f.n,f.es),literal=f.n<=12,expected=literal?!!brute(f.n,f.es):f.expected,agree=r.decision===(expected?"yes":"no");
  S.partition_checks++;S.partition_pass+=+r.partition;S.largest_n=Math.max(S.largest_n,f.n);S.largest_deficiency=Math.max(S.largest_deficiency,r.globalDef);
  if(r.decision==="yes"){S.positive_lifts++;S.invalid_lifts+=+!r.valid;}
  if(f.family==="small"){S.small++;S.small_agree+=+agree;S.small_fallback_cases+=+(r.fallback>0);S.small_all_matchable+=+r.allLocalMatch;S.small_matchable_despite_global_def+=+(r.allLocalMatch&&r.globalDef>0);}
  else{S.large_cases++;S.large_agree+=+agree;S.large_literal+=+literal;S.large_matchable_despite_global_def+=+(r.allLocalMatch&&r.globalDef>0);S.max_local_glued=Math.max(S.max_local_glued,r.maxLocal);S.glued.push({id:f.id,n:f.n,m:f.es.length,expected,comparison:literal?"literal":"proved family",...r});}
  check(agree&&r.partition&&(r.decision!=="yes"||r.valid)&&(f.family==="small"||expected===f.expected&&r.globalDef===f.k-1&&r.allLocalMatch&&r.blocks===f.k),{id:f.id,r,expected});
  raw.push([f.id,f.n,f.es.length,r.decision,+expected,literal?"literal":"proved family",r.blocks,r.maxLocal,r.globalDef,+r.allLocalMatch,r.fallback,+r.partition,r.valid??"NA"].join(","));
 }
 const t=triples(5);for(let m=0;m<1024;m++)record({id:`5:${m}`,n:5,es:t.filter((_,i)=>m&(1<<i)),family:"small"});
 record({id:"fano",n:7,es:fano,family:"small"});for(let i=0;i<7;i++)record({id:`fano-minus-${i}`,n:7,es:fano.filter((_,j)=>i!==j),family:"small"});
 for(const k of [1,2,4,8,16,32,64,128])for(const mode of ["star","chain","fano-star"]){
  let next=1,hub=0,es=[];
  for(let j=0;j<k;j++){const neg=mode==="fano-star"&&j===k-1,sz=neg?7:4,vertices=[hub,...Array.from({length:sz-1},()=>next++)];for(const e of neg?fano:triples(4))es.push(e.map(v=>vertices[v]));if(mode==="chain")hub=vertices[vertices.length-1];}
  record({id:`${mode}:${k}`,n:next,es,k,expected:mode!=="fano-star",family:"glued"});
 }
 const left=fano.slice(1),right=left.concat([[0,1,3]]);
 function relation(es,a,b){let rows=[];for(let i=0;i<2;i++)for(let j=0;j<2;j++)if(brute(7,es,[[a,i],[b,j]]))rows.push(`${i}${j}`);return rows;}
 const map=[0,7,8,1,9,10,11],union=left.concat(right.map(e=>e.map(v=>map[v])));
 S.foil={left:relation(left,0,1),right:relation(right,0,3),left_matching:match(7,left).size,right_matching:match(7,right).size,combined_n:12,combined_satisfiable:!!brute(12,union),combined_blocks:blocks(12,union).out.length};
 check(S.foil.left.join(",")==="00,11"&&S.foil.right.join(",")==="01,10"&&!S.foil.combined_satisfiable&&S.foil.combined_blocks===1,{foil:S.foil});
 return {summary:S,raw:raw.join("\n")+"\n"};
};
const r=run();const out=JSON.stringify(r.summary,null,2)+'\n';
if(process.argv.includes('--check')){for(const [f,v] of [['SUMMARY.json',out],['RAW.csv',r.raw]])if(fs.readFileSync(path.join(__dirname,f),'utf8')!==v)throw Error('replay mismatch '+f);console.log('Replay matched both files.');}else console.log(out);
if(r.summary.first_mismatch)process.exitCode=1;
