// Node.js, no dependencies. Bounded frontier DP; replay finite tests.
const fs=require('node:fs');const path=require('node:path');
const run=function run(){
 const fano=[[0,1,2],[0,3,4],[0,5,6],[1,3,5],[1,4,6],[2,3,6],[2,4,5]];
 const triples=n=>{const es=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++)es.push([i,j,k]);return es};
 const valid=(es,a)=>es.every(([x,y,z])=>a[x]!==a[y]||a[y]!==a[z]);
 function brute(n,es,pins=[]){for(let m=0;m<2**n;m++){if(!pins.every(([v,c])=>((m>>v)&1)===c))continue;if(es.every(([x,y,z])=>((m>>x)&1)!==((m>>y)&1)||((m>>y)&1)!==((m>>z)&1)))return true;}return false;}
 function order(a){const n=a.length,deg=Array(n).fill(0);for(const es of a)for(const v of es)deg[v]++;const q=[];for(let v=0;v<n;v++)if(deg[v]===0)q.push(v);const o=[];while(q.length){q.sort((a,b)=>b-a);const u=q.pop();o.push(u);for(const v of a[u])if(--deg[v]===0)q.push(v);}return o.length===n?o:null;}
 function makeCtx(cap=100000){return {states:0,hits:0,cap,maxFrontier:0};}
 function frontier(a,pins,ctx,providedOrder=null){
  const n=a.length,o=providedOrder||order(a);if(!o)return {verdict:"invalid-cut"};
  const rank=Array(n);o.forEach((v,i)=>rank[v]=i);
  const adj=o.map(v=>a[v].map(w=>rank[w]));
  const known=Array(n).fill(-1),start=pins.map(([v,c])=>2*rank[v]+c).sort((a,b)=>a-b);
  const memo=new Set();
  function dfs(s){
   const key=s.join(",");
   if(memo.has(key)){ctx.hits++;return 0;}
   if(ctx.states>=ctx.cap)return -1;
   ctx.states++;ctx.maxFrontier=Math.max(ctx.maxFrontier,s.length);
   if(!s.length)return 1;
   const x=s[0],u=x>>1,c=x&1,rest=s.slice(1);
   if(!adj[u].length){
    const ans=dfs(rest);
    if(ans===1){known[u]=c;return 1;}if(ans===-1)return -1;
   }else for(const v of adj[u]){
    const target=2*v+(1-c),at=rest.findIndex(y=>(y>>1)===v);
    if(at>=0&&rest[at]!==target)continue;
    const next=at>=0?rest:rest.concat([target]).sort((a,b)=>a-b);
    const ans=dfs(next);
    if(ans===1){known[u]=c;return 1;}if(ans===-1)return -1;
   }
   memo.add(key);return 0;
  }
  const ans=dfs(start);
  if(ans!==1)return {verdict:ans===-1?"unresolved":"no"};
  for(let i=n-1;i>=0;i--)if(known[i]<0)known[i]=adj[i].length?1-known[adj[i][0]]:0;
  const color=Array(n);o.forEach((v,i)=>color[v]=known[i]);
  return {verdict:"yes",color,valid:pins.every(([v,c])=>color[v]===c)&&a.every((es,u)=>!es.length||es.some(v=>color[v]!==color[u]))};
 }
 function match(n,es){
  const occ=Array(n).fill(-1),owner=Array(es.length).fill(-1);
  function dfs(i,seen){for(const v of es[i]){if(seen.has(v))continue;seen.add(v);if(occ[v]<0||dfs(occ[v],seen)){occ[v]=i;owner[i]=v;return true;}}return false;}
  let size=0;for(let i=0;i<es.length;i++)size+=+dfs(i,new Set());return {owner,occ,size};
 }
 function graph(n,es,M){const a=Array.from({length:n},()=>[]);es.forEach((e,i)=>{const u=M.owner[i];if(u>=0)a[u]=e.filter(v=>v!==u)});return a;}
 function greedyCut(a){
  const n=a.length,T=new Set();
  function find(){
   const status=Array(n).fill(0),path=[];
   function dfs(u){if(T.has(u))return null;if(status[u]===1)return path.slice(path.indexOf(u));if(status[u]===2)return null;status[u]=1;path.push(u);for(const v of a[u]){const c=dfs(v);if(c)return c;}path.pop();status[u]=2;return null;}
   for(let u=0;u<n;u++){const c=dfs(u);if(c)return c;}return null;
  }
  while(true){const c=find();if(!c)break;T.add(Math.min(...c));}return [...T].sort((a,b)=>a-b);
 }
 function closure(n,es,M){const C=new Set(),U=new Set(),q=[];es.forEach((_,i)=>{if(M.owner[i]<0){C.add(i);q.push(i)}});for(let p=0;p<q.length;p++)for(const v of es[q[p]])if(!U.has(v)){U.add(v);const j=M.occ[v];if(j>=0&&!C.has(j)){C.add(j);q.push(j);}}return U.size;}
 function integrated(n,es,M,T){
  const a=graph(n,es,M),cuts=new Set(T),E=es.filter((_,i)=>M.owner[i]<0||cuts.has(M.owner[i])),P=[...new Set(E.flat())].sort((a,b)=>a-b),d=es.length-M.size,q=E.length;
  for(const u of T)a[u]=[];
  const o=order(a),ctx=makeCtx();
  let pinTrials=0,acceptedPins=0;
  const meta=()=>({d,t:T.length,q,p:P.length,core:closure(n,es,M),states:ctx.states,hits:ctx.hits,maxFrontier:ctx.maxFrontier,pinTrials,acceptedPins});
  if(!o||q>d+T.length||P.length>3*q||new Set(M.owner.filter(v=>v>=0)).size!==M.size||M.owner.some((v,i)=>v>=0&&!es[i].includes(v)))return {verdict:"invalid-cut",...meta()};
  const pos=new Map(P.map((v,i)=>[v,i])),ee=E.map(e=>e.map(v=>pos.get(v)));
  for(let m=0;m<2**P.length;m++){
   pinTrials++;
   const colors=P.map((_,i)=>Math.floor(m/2**i)%2);
   if(!valid(ee,colors))continue;acceptedPins++;
   const pins=P.map((v,i)=>[v,colors[i]]),s=frontier(a,pins,ctx,o);
   if(s.verdict==="unresolved")return {verdict:s.verdict,...meta()};
   if(s.verdict==="invalid-cut")return {verdict:s.verdict,...meta()};
   if(s.verdict==="yes")return {verdict:"yes",valid:s.valid&&valid(es,s.color),...meta()};
  }
  return {verdict:"no",...meta()};
 }
 const S={dag_graphs:0,dag_pin_patterns:0,dag_agreement:0,dag_yes:0,dag_no:0,dag_invalid_witness:0,dag_states:0,dag_memo_hits:0,dag_max_frontier:0,foil:null,integrated_small:0,integrated_small_agreement:0,integrated_small_unresolved:0,integrated_invalid:0,large_fixtures:0,large_agreement:0,large_unresolved:0,large_independent_literal:0,large_max_vertices:0,first_mismatch:null,large_rows:[]};
 const rawDag=["graph,pin_pattern,brute,frontier,valid_witness,states,memo_hits,max_frontier"];
 const raw=["case,n,m,deficiency,cut_size,exceptional_clauses,pins,core,verdict,expected,comparison,witness_valid,states,memo_hits,max_frontier,pin_trials,accepted_pins"];
 function check(ok,x){if(!ok&&!S.first_mismatch)S.first_mismatch=x;}
 const dag=[];
 function gen(u,a){
  if(u===5){dag.push(a.map(x=>x.slice()));return;}
  gen(u+1,a.concat([[]]));for(let v=u+1;v<5;v++)for(let w=v+1;w<5;w++)gen(u+1,a.concat([[v,w]]));
 }
 gen(0,[]);
 for(let g=0;g<dag.length;g++){
  const a=dag[g],es=a.flatMap((e,u)=>e.length?[[u,...e]]:[]);S.dag_graphs++;
  for(let m=0;m<243;m++){
   let x=m;const pins=[];for(let v=0;v<5;v++){let d=x%3;x=Math.floor(x/3);if(d)pins.push([v,d-1]);}
   const exact=brute(5,es,pins),ctx=makeCtx(),r=frontier(a,pins,ctx,[0,1,2,3,4]),agree=(r.verdict==="yes")===exact&&["yes","no"].includes(r.verdict);
   S.dag_pin_patterns++;S.dag_agreement+=+agree;S.dag_yes+=+(r.verdict==="yes");S.dag_no+=+(r.verdict==="no");S.dag_states+=ctx.states;S.dag_memo_hits+=ctx.hits;S.dag_max_frontier=Math.max(S.dag_max_frontier,ctx.maxFrontier);
   if(r.verdict==="yes"&&(!r.valid||!valid(es,r.color)))S.dag_invalid_witness++;
   check(agree&&(r.verdict!=="yes"||r.valid&&valid(es,r.color)),{stage:"dag",g,m,exact,r});
   rawDag.push([g,m,+exact,r.verdict,r.valid??"NA",ctx.states,ctx.hits,ctx.maxFrontier].join(","));
  }
 }
 const fa=[[6,7],[6,7],[7,8],[7,8],[8,6],[8,6],[],[],[]],fp=[[0,0],[1,1],[2,0],[3,1],[4,0],[5,1]],fe=fa.flatMap((e,u)=>e.length?[[u,...e]]:[]);
 const each=fp.map(p=>({pin:p,literal:brute(9,fe,[p]),frontier:frontier(fa,[p],makeCtx()).verdict}));
 const joint={literal:brute(9,fe,fp),frontier:frontier(fa,fp,makeCtx()).verdict};S.foil={individual:each,joint};check(each.every(x=>x.literal&&x.frontier==="yes")&&!joint.literal&&joint.frontier==="no",{stage:"foil",each,joint});
 const t5=triples(5),fixtures=[];
 for(let m=0;m<1024;m++)fixtures.push({id:`5:${m}`,n:5,es:t5.filter((_,i)=>m&(1<<i))});
 fixtures.push({id:"fano",n:7,es:fano});
 for(let i=0;i<7;i++)fixtures.push({id:`fano-minus-${i}`,n:7,es:fano.filter((_,j)=>j!==i)});
 for(const f of fixtures){
  const M=match(f.n,f.es),T=greedyCut(graph(f.n,f.es,M)),exact=brute(f.n,f.es),r=integrated(f.n,f.es,M,T),agree=r.verdict===(exact?"yes":"no");
  S.integrated_small++;S.integrated_small_agreement+=+agree;S.integrated_small_unresolved+=+(r.verdict==="unresolved");S.integrated_invalid+=+(r.verdict==="invalid-cut"||r.verdict==="yes"&&!r.valid);
  check((agree||r.verdict==="unresolved")&&(r.verdict!=="yes"||r.valid),{stage:"integrated",id:f.id,exact,r});
  raw.push([f.id,f.n,f.es.length,r.d,r.t,r.q,r.p,r.core,r.verdict,+exact,"literal",r.valid??"NA",r.states,r.hits,r.maxFrontier,r.pinTrials,r.acceptedPins].join(","));
 }
 const FM=match(7,fano),FT=greedyCut(graph(7,fano,FM));
 for(const k of [6,12,24,64,128,256,512])for(const neg of [false,true]){
  const off=neg?7:0,n=k+off,ring=Array.from({length:k},(_,i)=>[off+i,off+(i+1)%k,off+(i+2)%k]);
  const es=neg?fano.concat(ring,[[0,7,8]]):ring.concat([[0,2,3]]);
  const owner=(neg?FM.owner:[]).concat(Array.from({length:k},(_,i)=>off+i),[-1]),occ=Array(n).fill(-1);
  owner.forEach((v,i)=>{if(v>=0)occ[v]=i;});
  const M={owner,occ,size:n},T=(neg?FT:[]).concat([off,off+1]),r=integrated(n,es,M,T),literal=n<=16,exact=literal?brute(n,es):!neg,id=`${neg?"fano-ring":"ring"}:${k}`;
  const agree=r.verdict===(exact?"yes":"no");
  S.large_fixtures++;S.large_agreement+=+agree;S.large_unresolved+=+(r.verdict==="unresolved");S.large_independent_literal+=+literal;S.large_max_vertices=Math.max(S.large_max_vertices,n);
  check(exact===!neg&&(agree||r.verdict==="unresolved")&&r.core===n&&r.d===1&&(r.verdict!=="yes"||r.valid),{stage:"large",id,exact,r});
  const row={id,n,m:es.length,expected:exact,comparison:literal?"literal":"proved family",...r};S.large_rows.push(row);
  raw.push([id,n,es.length,r.d,r.t,r.q,r.p,r.core,r.verdict,+exact,row.comparison,r.valid??"NA",r.states,r.hits,r.maxFrontier,r.pinTrials,r.acceptedPins].join(","));
 }
 return {summary:S,raw:raw.join("\n")+"\n",rawDag:rawDag.join("\n")+"\n"};
};
const r=run();const out=JSON.stringify(r.summary,null,2)+'\n';
if(process.argv.includes('--check')){for(const [f,v] of [['SUMMARY.json',out],['RAW.csv',r.raw],['DAG-RAW.csv',r.rawDag]])if(fs.readFileSync(path.join(__dirname,f),'utf8')!==v)throw Error('replay mismatch '+f);console.log('Replay matched all three files.');}else console.log(out);
if(r.summary.first_mismatch)process.exitCode=1;
