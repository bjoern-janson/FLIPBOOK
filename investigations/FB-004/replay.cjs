// Node.js, no dependencies. Finite cycle enumeration, not the polynomial RST backend.
const fs=require('node:fs');const path=require('node:path');
const run=function run(){
 const fano=[[0,1,2],[0,3,4],[0,5,6],[1,3,5],[1,4,6],[2,3,6],[2,4,5]];
 const extended=fano.concat([[0,7,8]]);
 const star=[[0,1,2],[0,3,4],[0,5,6],[0,7,8]];
 const triples=n=>{const es=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++)es.push([i,j,k]);return es};
 const maxdeg=(n,es)=>{const d=Array(n).fill(0);for(const e of es)for(const v of e)d[v]++;return Math.max(0,...d)};
 const literal=(n,es)=>{for(let m=0;m<2**n;m++){const c=Array.from({length:n},(_,i)=>(m>>i)&1);if(valid(es,c))return c;}return null;};
 function valid(es,c){return es.every(e=>e.some(v=>c[v]!==c[e[0]]));}
 function match(n,es){
  const occ=Array(n).fill(-1),owners=Array(es.length).fill(-1);
  function visit(i,seen){
   for(const v of es[i]){if(seen.has(v))continue;seen.add(v);if(occ[v]===-1||visit(occ[v],seen)){occ[v]=i;owners[i]=v;return true;}}
   return false;
  }
  let size=0;for(let i=0;i<es.length;i++)if(visit(i,new Set()))size++;
  return {size,owners,occ};
 }
 function digraph(n,es,M){
  const a=Array.from({length:n},()=>[]),rev=Array.from({length:n},()=>[]);
  es.forEach((e,i)=>{const u=M.owners[i];if(u>=0)for(const v of e)if(v!==u){a[u].push(v);rev[v].push(u);}});
  const visited=new Set(),order=[];
  function dfs(v){if(visited.has(v))return;visited.add(v);for(const w of a[v])dfs(w);order.push(v);}
  for(let i=0;i<n;i++)dfs(i);
  const component=Array(n).fill(-1),scc=[];
  function back(v,k){if(component[v]>=0)return;component[v]=k;scc[k].push(v);for(const w of rev[v])back(w,k);}
  for(let i=order.length-1;i>=0;i--){const v=order[i];if(component[v]<0){scc.push([]);back(v,scc.length-1);}}
  const terminal=scc.filter((vs)=>vs.every(u=>a[u].every(v=>component[v]===component[u])));
  const weak=Array(n).fill(-1),wc=[];
  function flood(v,k){if(weak[v]>=0)return;weak[v]=k;wc[k].push(v);for(const w of a[v])flood(w,k);for(const w of rev[v])flood(w,k);}
  for(let i=0;i<n;i++)if(weak[i]<0){wc.push([]);flood(i,wc.length-1);}
  return {a,rev,terminal,weak,wc};
 }
 function evenCycle(a,vs){
  const allowed=new Set(vs);
  for(const start of vs){const path=[start],seen=new Set(path);
   function search(u){for(const v of a[u])if(allowed.has(v)){if(v===start){if(path.length%2===0&&path.length>1)return path.slice();}else if(!seen.has(v)&&v>=start){seen.add(v);path.push(v);const r=search(v);if(r)return r;path.pop();seen.delete(v);}}return null;}
   const c=search(start);if(c)return c;
  }return null;
 }
 function solve(n,es,execute){
  const M=match(n,es);
  if(M.size!==es.length)return {matched:M.size,decision:"no-matching",terminal_owner_count:null,closed_owner:null,valid:null};
  const D=digraph(n,es,M),ownerSCC=D.terminal.filter(vs=>vs.some(v=>M.occ[v]>=0));
  const closed=ownerSCC.every(vs=>vs.length===D.wc[D.weak[vs[0]]].length&&vs.every(v=>D.a[v].length===2&&D.rev[v].length===2));
  if(!execute)return {matched:M.size,decision:"skipped",terminal_owner_count:ownerSCC.length,closed_owner:closed,valid:null};
  const color=Array(n).fill(-1),q=[],cycles=[];
  for(const vs of D.terminal){
   if(vs.length===1&&D.a[vs[0]].length===0){color[vs[0]]=0;q.push(vs[0]);continue;}
   const c=evenCycle(D.a,vs);
   if(!c)return {matched:M.size,decision:"no",terminal_owner_count:ownerSCC.length,closed_owner:closed,valid:null};
   cycles.push(c);c.forEach((v,i)=>{color[v]=i%2;q.push(v);});
  }
  for(let p=0;p<q.length;p++)for(const u of D.rev[q[p]])if(color[u]<0){color[u]=1-color[q[p]];q.push(u);}
  return {matched:M.size,decision:"yes",terminal_owner_count:ownerSCC.length,closed_owner:closed,valid:color.every(v=>v>=0)&&valid(es,color)&&cycles.every(c=>c.length%2===0&&c.every((u,i)=>D.a[u].includes(c[(i+1)%c.length])))};
 }
 function compile(n,es){
  let next=0;const occ=Array.from({length:n},()=>[]),out=es.map(e=>e.map(v=>{const a=next++;occ[v].push(a);return a;}));
  function gadget(term){const map=term.concat(Array.from({length:4},()=>next++));for(const e of fano.slice(1))out.push(e.map(i=>map[i]));}
  for(const o of occ){const r=o.length;if(r<2)continue;if(r===2){gadget([o[0],o[1],next++]);continue;}if(r===3){gadget(o.slice());continue;}
   const con=Array.from({length:r-3},()=>next++),k=r-2;
   for(let i=0;i<k;i++)gadget(i===0?[o[0],o[1],con[0]]:i===k-1?[con[i-1],o[r-2],o[r-1]]:[con[i-1],o[i+1],con[i]]);
  }return {n:next,edges:out};
 }
 const fixtures=[];const t=triples(5);for(let m=0;m<1024;m++)fixtures.push({id:`5:${m}`,n:5,edges:t.filter((_,i)=>m&(1<<i)),family:"exhaustive"});
 fixtures.push({id:"fano",n:7,edges:fano,family:"fano"});
 for(let i=0;i<7;i++)fixtures.push({id:`fano-minus-${i}`,n:7,edges:fano.filter((_,j)=>i!==j),family:"fano"});
 let seed=3383;function rng(k){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%k;}
 function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rng(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
 const genSeen=new Set();let duplicates=0;
 for(let i=0;i<128;i++){let n=6+i%7,edges=[],d=Array(n).fill(0),seen=new Set();
  function add(e){e=e.slice().sort((a,b)=>a-b);const key=e.join(",");if(seen.has(key)||e.some(v=>d[v]>=3))return;seen.add(key);edges.push(e);e.forEach(v=>d[v]++);}
  if(n%3===0){for(let j=0;j<1+i%3;j++){const v=shuffle(Array.from({length:n},(_,i)=>i));for(let k=0;k<n;k+=3)add(v.slice(k,k+3));}}
  else {const target=1+rng(n);for(const e of shuffle(triples(n))){if(edges.length>=target)break;add(e);}}
  const key=n+"|"+edges.map(e=>e.join(",")).sort().join(";");
  if(genSeen.has(key))duplicates++;genSeen.add(key);
  fixtures.push({id:`generated:${i}`,n,edges,family:"generated"});
 }
 fixtures.push({id:"fano-attached",n:9,edges:extended,family:"contrast"});
 fixtures.push({id:"degree-four-star",n:9,edges:star,family:"contrast"});
 fixtures.push({id:"compiled-fano",...compile(7,fano),family:"contrast"});
 fixtures.push({id:"compiled-fano-attached",...compile(9,extended),family:"contrast"});
 const S={input_fixtures:fixtures.length,eligible_small:0,eligible_agreement:0,eligible_yes:0,eligible_no:0,eligible_matching_fail:0,eligible_closed_owner_fail:0,eligible_invalid_witness:0,excluded_degree_over_three:0,excluded_large:0,generated_duplicates:duplicates,generated_saturated_components_cases:0,generated_with_owner_terminal_scc:0,max_small_n:0,first_mismatch:null,contrast:[],minimal_cores:[]};
 const raw=["case,family,n,m,max_degree,matching,exact_verdict,cycle_verdict,terminal_owner_sccs,closed_saturated_owner_sccs,witness_valid"];
 for(const f of fixtures){const d=maxdeg(f.n,f.edges),eligible=d<=3&&f.n<=12;
  if(d>3&&f.family!=="contrast"){S.excluded_degree_over_three++;raw.push([f.id,f.family,f.n,f.edges.length,d,"skip","skip","skip","NA","NA","NA"].join(","));continue;}
  const exact=f.n<=12?(literal(f.n,f.edges)?"yes":"no"):"skipped";
  const r=solve(f.n,f.edges,f.n<=12);
  if(f.n<=12)S.max_small_n=Math.max(S.max_small_n,f.n);else S.excluded_large++;
  if(eligible){
   S.eligible_small++;if(exact==="yes")S.eligible_yes++;else S.eligible_no++;
   if(r.decision===exact)S.eligible_agreement++;
   if(r.matched!==f.edges.length)S.eligible_matching_fail++;
   if(!r.closed_owner)S.eligible_closed_owner_fail++;
   if(r.valid===false)S.eligible_invalid_witness++;
   if((r.decision!==exact||!r.closed_owner||r.valid===false)&&!S.first_mismatch)S.first_mismatch={id:f.id,r,exact};
   if(f.family==="generated"&&r.terminal_owner_count>0){S.generated_with_owner_terminal_scc++;S.generated_saturated_components_cases++;}
  }
  if(f.family==="contrast"){
   S.contrast.push({id:f.id,n:f.n,m:f.edges.length,degree:d,exact,...r});
   if(exact!=="skipped"&&r.decision!=="no-matching"&&(r.decision!==exact||r.valid===false)&&!S.first_mismatch)S.first_mismatch={id:f.id,r,exact};
  }
  raw.push([f.id,f.family,f.n,f.edges.length,d,r.matched,exact,r.decision,r.terminal_owner_count,r.closed_owner,r.valid].join(","));
 }
 for(const [name,n,es] of [["fano",7,fano],["fano-attached",9,extended]]){const unsat=new Set();for(let m=1;m<2**es.length;m++)if(!literal(n,es.filter((_,i)=>m&(1<<i))))unsat.add(m);
  for(const m of unsat){let minimal=true;for(let i=0;i<es.length;i++)if(m&(1<<i)&&unsat.has(m^(1<<i)))minimal=false;if(!minimal)continue;
   const core=es.filter((_,i)=>m&(1<<i)),v=new Set(core.flat()),d=Array(n).fill(0);for(const e of core)e.forEach(x=>d[x]++);
   const attached=es.some((e,i)=>!(m&(1<<i))&&e.some(x=>v.has(x)));
   S.minimal_cores.push({fixture:name,mask:m,vertices:v.size,edges:core.length,all_internal_degree_three:[...v].every(x=>d[x]===3),attached,full_degree:maxdeg(n,es)});
  }
 }
 return {summary:S,raw:raw.join("\n")+"\n"};
};
const r=run();const out=JSON.stringify(r.summary,null,2)+'\n';
if(process.argv.includes('--check')){for(const [f,v] of [['SUMMARY.json',out],['RAW.csv',r.raw]])if(fs.readFileSync(path.join(__dirname,f),'utf8')!==v)throw Error('replay mismatch '+f);console.log('Replay matched both files.');}else console.log(out);
if(r.summary.first_mismatch)process.exitCode=1;
