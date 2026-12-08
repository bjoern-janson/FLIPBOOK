// Node.js, no dependencies; finite parity-cycle enumeration, not RST backend.
const fs=require('node:fs');const path=require('node:path');
const run=function run(oldRaw){
 const fano=[[0,1,2],[0,3,4],[0,5,6],[1,3,5],[1,4,6],[2,3,6],[2,4,5]];
 const triples=n=>{const out=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++)out.push([i,j,k]);return out;};
 const valid=(es,a)=>es.every(e=>e.some(v=>a[v]!==a[e[0]]));
 const validSigned=(es,a)=>es.every(e=>e.some(([v,s])=>(a[v]^s)!==(a[e[0][0]]^e[0][1])));
 function literal(n,es){const out=[];for(let m=0;m<2**n;m++){const a=Array.from({length:n},(_,i)=>(m>>i)&1);if(valid(es,a))out.push(m);}return out;}
 function exact(sol,p){return sol.some(m=>p.every(([v,c])=>((m>>v)&1)===c));}
 function patterns(n,cap){const out=[];for(let k=0;k<3**n;k++){let x=k,p=[];for(let v=0;v<n;v++){const d=x%3;x=Math.floor(x/3);if(d)p.push([v,d-1]);}if(p.length<=cap)out.push({id:k,p});}return out;}
 function reduce(n,es,p){
  const pins=new Map(p),anchor=p.length?p[0][1]:0,rep=p.length?0:-1;
  let next=p.length?1:0;const map=Array(n);
  for(let v=0;v<n;v++)map[v]=pins.has(v)?[rep,pins.get(v)^anchor]:[next++,0];
  const dedup=new Map();let taut=0,dupes=0,single=false;
  for(const e of es){
   const signs=new Map();let tautology=false;
   for(const v of e){const [w,s]=map[v];if(signs.has(w)&&signs.get(w)!==s){tautology=true;break;}signs.set(w,s);}
   if(tautology){taut++;continue;}
   const lits=[...signs.entries()].sort((a,b)=>a[0]-b[0]);if(lits.length<2){single=true;continue;}
   const flip=lits[0][1],canon=lits.map(([v,s])=>[v,s^flip]),key=canon.map(x=>x.join(":")).join(";");
   if(dedup.has(key))dupes++;else dedup.set(key,canon);
  }
  return {n:next,rr:[...dedup.values()],map,anchor,rep,single,taut,dupes};
 }
 function matching(n,es){
  const occ=Array(n).fill(-1),owner=Array(es.length).fill(-1);
  function dfs(i,seen){for(const [v] of es[i]){if(seen.has(v))continue;seen.add(v);if(occ[v]<0||dfs(occ[v],seen)){occ[v]=i;owner[i]=v;return true;}}return false;}
  let size=0;for(let i=0;i<es.length;i++)size+=+dfs(i,new Set());return {owner,occ,size};
 }
 function graph(n,es,M){
  const a=Array.from({length:n},()=>[]);
  es.forEach((e,i)=>{const u=M.owner[i],su=e.find(x=>x[0]===u)[1];a[u]=e.filter(x=>x[0]!==u).map(([v,s])=>[v,1^su^s]);});
  return a;
 }
 function paritySolve(a){
  const n=a.length,rev=Array.from({length:n},()=>[]);
  for(let u=0;u<n;u++)for(const [v,b] of a[u])rev[v].push([u,b]);
  const seen=new Set(),order=[];function dfs(u){if(seen.has(u))return;seen.add(u);for(const [v] of a[u])dfs(v);order.push(u);}for(let u=0;u<n;u++)dfs(u);
  const comp=Array(n).fill(-1),scc=[];function back(u,k){if(comp[u]>=0)return;comp[u]=k;scc[k].push(u);for(const [v] of rev[u])back(v,k);}
  for(let i=order.length-1;i>=0;i--)if(comp[order[i]]<0){scc.push([]);back(order[i],scc.length-1);}
  function cycle(vs){
   const allow=new Set(vs);
   for(const s of vs){
    const path=[s],bits=[],inPath=new Set(path);
    function find(u,par){
     for(const [v,b] of a[u])if(allow.has(v)){
      if(v===s){if(path.length>=2&&(par^b)===0)return {vs:path.slice(),bits:bits.concat(b)};}
      else if(v>=s&&!inPath.has(v)){inPath.add(v);path.push(v);bits.push(b);const c=find(v,par^b);if(c)return c;bits.pop();path.pop();inPath.delete(v);}
     }
     return null;
    }
    const c=find(s,0);if(c)return c;
   }
   return null;
  }
  const color=Array(n).fill(-1),q=[];
  for(const vs of scc){
   if(vs.some(u=>a[u].some(([v])=>comp[v]!==comp[u])))continue;
   if(vs.length===1&&!a[vs[0]].length){color[vs[0]]=0;q.push(vs[0]);continue;}
   const c=cycle(vs);if(!c)return null;
   let b=0;for(let i=0;i<c.vs.length;i++){color[c.vs[i]]=b;q.push(c.vs[i]);b^=c.bits[i];}
   if(b!==0)throw Error("bad cycle parity");
  }
  for(let p=0;p<q.length;p++)for(const [u,b] of rev[q[p]])if(color[u]<0){color[u]=color[q[p]]^b;q.push(u);}
  if(color.some(x=>x<0)||!a.every((e,u)=>e.length===0||e.some(([v,b])=>(color[u]^color[v])===b)))throw Error("invalid graph witness");
  return color;
 }
 function subdivide(a){
  const out=Array.from({length:a.length},()=>[]);
  for(let u=0;u<a.length;u++)for(const [v,b] of a[u]){
   if(b===1)out[u].push([v,1]);else{const w=out.length;out.push([[v,1]]);out[u].push([w,1]);}
  }
  return out;
 }
 function solve(n,es,p){
  const R=reduce(n,es,p);
  if(R.single)return {decision:"no",reason:"singleton",valid:null,subdivision:null,subValid:null,taut:R.taut,dupes:R.dupes};
  const M=matching(R.n,R.rr);
  if(M.size!==R.rr.length)return {decision:"unresolved",reason:"unmatchable",valid:null,subdivision:null,subValid:null,taut:R.taut,dupes:R.dupes};
  const G=graph(R.n,R.rr,M),a=paritySolve(G),b=paritySolve(subdivide(G));
  function lift(c){
   if(c===null)return null;const flip=p.length?(c[R.rep]^R.anchor):0;
   const orig=R.map.map(([v,s])=>c[v]^s^flip);
   return validSigned(R.rr,c)&&valid(es,orig)&&p.every(([v,k])=>orig[v]===k);
  }
  return {decision:a===null?"no":"yes",reason:"cycle",valid:lift(a),subdivision:b===null?"no":"yes",subValid:lift(b),taut:R.taut,dupes:R.dupes};
 }
 const pats={4:patterns(4,4),5:patterns(5,2),7:patterns(7,3)};
 const oldLines=oldRaw.trimEnd().split("\n"),old=new Map();
 if(oldLines.shift()!=="formula,n,m,pattern_order,truth,slack,decision,reason,valid")throw Error("prior header mismatch");
 for(const l of oldLines){const row=l.split(",");if(row.length!==9||old.has(row[0]))throw Error("prior row invalid");old.set(row[0],row);}
 const S={total:0,expected_yes:0,expected_no:0,old_resolved:0,old_unresolved:0,resolved:0,unresolved:0,newly_resolved:0,new_yes:0,new_no:0,old_resolved_lost:0,wrong:0,invalid_lifts:0,subdivision_checks:0,subdivision_disagreements:0,subdivision_invalid_lifts:0,singleton_rejections:0,reduced_matchable:0,resolved_yes:0,resolved_no:0,fixtures_with_tautology:0,fixtures_with_dedup:0,cohorts:{},foils:{},first_mismatch:null};
 const raw=["formula,n,m,pattern_order,truth,old_decision,signed_decision,reason,valid,subdivision,subdivision_valid"];
 const used=new Set();
 function mismatch(x){if(!S.first_mismatch)S.first_mismatch=x;}
 function record(id,n,es){
  const sol=literal(n,es),o=old.get(id);if(!o||+o[1]!==n||+o[2]!==es.length||o[3]!==`ternary-${n}-cap-${n===5?2:n===7?3:4}`||o[4].length!==pats[n].length||o[6].length!==pats[n].length)throw Error("prior alignment failure "+id);
  used.add(id);
  const co=S.cohorts[n]??={formulas:0,cases:0,old_resolved:0,resolved:0,newly_resolved:0,unresolved:0};co.formulas++;
  let truth="",dec="",why="",lift="",sub="",slift="";
  for(let j=0;j<pats[n].length;j++){
   const {id:pid,p}=pats[n][j],e=exact(sol,p),r=solve(n,es,p),oldD=o[6][j],d=r.decision==="yes"?"Y":r.decision==="no"?"N":"U",oldResolved=oldD!=="U",resolved=d!=="U";
   if(!["Y","N","U"].includes(oldD)||o[4][j]!==+e+"")throw Error("prior truth alignment failure "+id+" "+pid);
   S.total++;S.expected_yes+=+e;S.expected_no+=+!e;S.old_resolved+=+oldResolved;S.old_unresolved+=+!oldResolved;S.resolved+=+resolved;S.unresolved+=+!resolved;
   co.cases++;co.old_resolved+=+oldResolved;co.resolved+=+resolved;co.unresolved+=+!resolved;
   if(!oldResolved&&resolved){S.newly_resolved++;co.newly_resolved++;S.new_yes+=+(d==="Y");S.new_no+=+(d==="N");}
   if(oldResolved&&!resolved){S.old_resolved_lost++;mismatch({id,pid,p,oldD,r});}
   if(resolved&&(d==="Y")!==e){S.wrong++;mismatch({id,pid,p,e,r});}
   if(d==="Y"&&!r.valid){S.invalid_lifts++;mismatch({id,pid,p,e,r});}
   if(r.subdivision!==null){S.subdivision_checks++;if(r.subdivision!==r.decision){S.subdivision_disagreements++;mismatch({id,pid,p,e,r});}if(r.subdivision==="yes"&&!r.subValid){S.subdivision_invalid_lifts++;mismatch({id,pid,p,e,r});}}
   S.singleton_rejections+=+(r.reason==="singleton");S.reduced_matchable+=+(r.reason==="cycle");S.resolved_yes+=+(d==="Y");S.resolved_no+=+(d==="N");S.fixtures_with_tautology+=+(r.taut>0);S.fixtures_with_dedup+=+(r.dupes>0);
   truth+=e?"1":"0";dec+=d;why+=r.reason==="singleton"?"S":r.reason==="cycle"?"C":"M";lift+=r.valid===null?"-":r.valid?"1":"0";sub+=r.subdivision===null?"-":r.subdivision==="yes"?"Y":"N";slift+=r.subValid===null?"-":r.subValid?"1":"0";
  }
  raw.push([id,n,es.length,o[3],truth,o[6],dec,why,lift,sub,slift].join(","));
 }
 for(const n of [4,5]){const t=triples(n);for(let m=0;m<2**t.length;m++)record(`n${n}:${m}`,n,t.filter((_,i)=>m&(1<<i)));}
 record("fano",7,fano);for(let i=0;i<7;i++)record(`fano-minus-${i}`,7,fano.filter((_,j)=>i!==j));
 const eq=fano.slice(1),neq=eq.concat([[0,1,3]]);record("fano-neq",7,neq);
 if(used.size!==old.size)throw Error("extra prior rows");
 function projection(n,es,ports){
  const sol=literal(n,es),out=[];for(let m=0;m<2**ports.length;m++){const p=ports.map((v,i)=>[v,(m>>(ports.length-i-1))&1]);out.push({bits:p.map(x=>x[1]).join(""),exact:exact(sol,p),...solve(n,es,p)});}return out;
 }
 const k4=triples(4),pairs=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)pairs.push({ports:[i,j],rows:projection(4,k4,[i,j])});
 S.foils={k4_pairs:pairs,k4_triple:projection(4,k4,[0,1,2]),eq_pair:projection(7,eq,[0,1]),neq_pair:projection(7,neq,[0,3])};
 return {summary:S,raw:raw.join("\n")+"\n"};
};
const r=run(fs.readFileSync(path.join(__dirname,'../FB-009/RAW.csv'),'utf8'));const out=JSON.stringify(r.summary,null,2)+'\n';
if(process.argv.includes('--check')){for(const [f,v] of [['SUMMARY.json',out],['RAW.csv',r.raw]])if(fs.readFileSync(path.join(__dirname,f),'utf8')!==v)throw Error('replay mismatch '+f);console.log('Replay matched both files.');}else console.log(out);
if(r.summary.first_mismatch)process.exitCode=1;
