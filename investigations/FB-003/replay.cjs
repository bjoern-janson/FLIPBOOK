// Node.js, no dependencies. Recompute the amended run.
const fs=require('node:fs');
const path=require('node:path');
const run=function run() {
 const fano=[[0,1,2],[0,3,4],[0,5,6],[1,3,5],[1,4,6],[2,3,6],[2,4,5]],g=fano.slice(1);
 const good=(es,a)=>es.every(([x,y,z])=>!(a[x]===a[y]&&a[y]===a[z]));
 const bits=(m,n)=>Array.from({length:n},(_,i)=>(m>>i)&1);
 const terminalCounts={};let fullCount=0;
 for(let m=0;m<128;m++){const a=bits(m,7);if(good(fano,a))fullCount++;if(good(g,a)){let k=a.slice(0,3).join("");terminalCounts[k]=(terminalCounts[k]||0)+1;}}
 const cases=[],triples=[],selected=new Set([0,1,3,7,15,31,63,127,255,511,1022,1023]);
 for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)for(let c=b+1;c<5;c++)triples.push([a,b,c]);
 for(let m=0;m<1024;m++)cases.push({id:`5:${m}`,n:5,edges:triples.filter((_,i)=>m&(1<<i)),check:selected.has(m)});
 cases.push({id:"fano",n:7,edges:fano,check:true});
 for(let i=0;i<7;i++)cases.push({id:`fano-minus-${i}`,n:7,edges:fano.filter((_,j)=>i!==j),check:true});
 function compile(n,edges){
  const occ=Array.from({length:n},()=>[]),clauses=[],labels=[],gadgets=[];
  function alloc(v){const id=labels.length;labels.push(v);return id;}
  for(const e of edges)clauses.push(e.map(v=>{const x=alloc(v);occ[v].push(x);return x;}));
  function attach(v,term){
   const priv=Array.from({length:4},()=>alloc(v)),map=term.concat(priv);
   for(const e of g)clauses.push(e.map(x=>map[x]));
   gadgets.push({v,term,priv});
  }
  for(let v=0;v<n;v++){
   const o=occ[v],r=o.length;
   if(r<=1)continue;
   if(r===2){attach(v,[o[0],o[1],alloc(v)]);continue;}
   if(r===3){attach(v,o.slice());continue;}
   const conn=Array.from({length:r-3},()=>alloc(v)),k=r-2;
   for(let i=0;i<k;i++)attach(v,i===0?[o[0],o[1],conn[0]]:i===k-1?[conn[i-1],o[r-2],o[r-1]]:[conn[i-1],o[i+1],conn[i]]);
  }
  return {occ,clauses,labels,gadgets,n:labels.length,m:edges.length};
 }
 // Generic solver uses only the literal clause list, not the compiler mapping.
 function solve(n,edges,limit=1000){
  let nodes=0,timeout=false;
  const a=new Int8Array(n).fill(-1),trail=[];
  function undo(s){while(trail.length>s)a[trail.pop()]=-1;}
  function dfs(){
   if(nodes>=limit){timeout=true;return null;}nodes++;
   const s=trail.length;
   let changed;
   do{
    changed=false;
    for(const e of edges){
     let z=0,o=0,u=-1,unknown=0;
     for(const v of e){if(a[v]<0){unknown++;u=v;}else if(a[v]===0)z++;else o++;}
     if(z&&o)continue;
     if(!unknown){undo(s);return null;}
     if(unknown===1&&(z===2||o===2)){a[u]=z===2?1:0;trail.push(u);changed=true;}
    }
   }while(changed);
   const score=new Int32Array(n);let remaining=false;
   for(const e of edges){let z=false,o=false;for(const v of e){z=z||a[v]===0;o=o||a[v]===1;}if(z&&o)continue;remaining=true;for(const v of e)if(a[v]<0)score[v]++;}
   if(!remaining)return Array.from(a,x=>x<0?0:x);
   let v=-1;
   for(let i=0;i<n;i++)if(a[i]<0&&score[i]>0&&(v<0||score[i]>score[v]))v=i;
   if(v<0){undo(s);return null;}
   const p=trail.length;
   for(let b=0;b<=1;b++){a[v]=b;trail.push(v);const w=dfs();if(w)return w;undo(p);if(timeout)break;}
   undo(s);return null;
  }
  const witness=dfs();return {verdict:witness?"yes":timeout?"unresolved":"no",nodes,witness};
 }
 function structural(c,edges){
  const deg=Array(c.n).fill(0),seen=new Set();let ok=true;
  for(const e of c.clauses){
   if(e.length!==3||new Set(e).size!==3||e.some(v=>!Number.isInteger(v)||v<0||v>=c.n)){ok=false;continue;}
   for(const v of e)deg[v]++;
   for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const k=[e[i],e[j]].sort((a,b)=>a-b).join(":");if(seen.has(k))ok=false;seen.add(k);}
  }
  const maxDegree=Math.max(0,...deg);
  const uf=Array.from({length:c.n},(_,i)=>i);
  function root(x){while(uf[x]!==x){uf[x]=uf[uf[x]];x=uf[x];}return x;}
  for(const g of c.gadgets){uf[root(g.term[1])]=root(g.term[0]);uf[root(g.term[2])]=root(g.term[0]);}
  const renaming=new Map();
  for(let v=0;v<c.occ.length;v++){const o=c.occ[v];if(!o.length)continue;const r=root(o[0]);if(o.some(x=>root(x)!==r)||renaming.has(r))ok=false;renaming.set(r,v);}
  const recovered=c.clauses.slice(0,c.m).map(e=>e.map(x=>renaming.get(root(x))));
  return {ok:ok&&maxDegree<=4&&JSON.stringify(recovered)===JSON.stringify(edges)&&c.gadgets.length<=3*edges.length&&c.clauses.length<=19*edges.length&&c.n<=18*edges.length,maxDegree};
 }
 const S={fixtures:cases.length,gadget_assignments:128,full_fano_satisfying_assignments:fullCount,terminal_extension_counts:terminalCounts,structural_pass:0,input_yes:0,input_no:0,lift_pass:0,generic_selected:0,generic_agreement:0,generic_unresolved:0,generic_skipped:0,project_pass:0,generic_yes:0,generic_no:0,max_degree:0,max_compiled_vertices:0,max_compiled_edges:0,first_mismatch:null,selected:[]};
 const raw=["case,input_verdict,compiled_verdict,vertices,edges,gadgets,max_degree,solver_nodes,structure_ok,lift_ok,project_ok"];
 if(fullCount!==0||Object.keys(terminalCounts).sort().join(",")!=="000,111")S.first_mismatch={fullCount,terminalCounts};
 for(const f of cases){
  let w=null;for(let m=0;m<1<<f.n;m++){const a=bits(m,f.n);if(good(f.edges,a)){w=a;break;}}
  const yes=!!w;S.input_yes+=+yes;S.input_no+=+!yes;
  const c=compile(f.n,f.edges),st=structural(c,f.edges);S.structural_pass+=+st.ok;
  let lift=null,proj=null;
  if(yes){let a=c.labels.map(v=>w[v]);for(const g of c.gadgets)for(const x of g.priv)a[x]=1-w[g.v];lift=good(c.clauses,a);S.lift_pass+=+lift;}
  let s={verdict:"skipped",nodes:0};
  if(f.check){
   S.generic_selected++;s=solve(c.n,c.clauses);
   if(s.verdict==="yes"){
    S.generic_yes++;const a=c.occ.map(o=>o.length?s.witness[o[0]]:0);
    proj=good(c.clauses,s.witness)&&c.occ.every((o,v)=>o.every(x=>s.witness[x]===a[v]))&&good(f.edges,a);S.project_pass+=+proj;
   }else if(s.verdict==="no")S.generic_no++;else S.generic_unresolved++;
   if(s.verdict===(yes?"yes":"no"))S.generic_agreement++;
   S.selected.push({id:f.id,input:yes?"yes":"no",compiled:s.verdict,nodes:s.nodes});
  }else S.generic_skipped++;
  if((!st.ok||lift===false||proj===false||(f.check&&s.verdict!=="unresolved"&&s.verdict!==(yes?"yes":"no")))&&!S.first_mismatch)S.first_mismatch={id:f.id,st,lift,proj,yes,verdict:s.verdict};
  S.max_degree=Math.max(S.max_degree,st.maxDegree);S.max_compiled_vertices=Math.max(S.max_compiled_vertices,c.n);S.max_compiled_edges=Math.max(S.max_compiled_edges,c.clauses.length);
  raw.push([f.id,yes?"yes":"no",s.verdict,c.n,c.clauses.length,c.gadgets.length,st.maxDegree,s.nodes,+st.ok,lift===null?"NA":+lift,proj===null?"NA":+proj].join(","));
 }
 return {summary:S,raw:raw.join("\n")+"\n"};
};
const r=run();
const output=JSON.stringify(r.summary,null,2)+'\n';
if(process.argv.includes('--check')){
 for(const [name,value] of [['SUMMARY.json',output],['RAW.csv',r.raw]])if(fs.readFileSync(path.join(__dirname,name),'utf8')!==value)throw Error('replay mismatch '+name);
 console.log('Replay matched both files.');
}else console.log(output);
if(r.summary.first_mismatch)process.exitCode=1;
