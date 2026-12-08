// Node.js, no dependencies; finite cycle enumeration, not RST backend.
const fs=require('node:fs');const path=require('node:path');
const run=function run(){
 const fano=[[0,1,2],[0,3,4],[0,5,6],[1,3,5],[1,4,6],[2,3,6],[2,4,5]];
 const triples=n=>{const es=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++)es.push([i,j,k]);return es};
 const valid=(es,a)=>es.every(e=>e.some(v=>a[v]!==a[e[0]]));
 function matching(n,es,banned=new Set()){
  const occ=Array(n).fill(-1),owner=Array(es.length).fill(-1);
  function dfs(i,seen){for(const v of es[i]){if(banned.has(v)||seen.has(v))continue;seen.add(v);if(occ[v]<0||dfs(occ[v],seen)){occ[v]=i;owner[i]=v;return true;}}return false;}
  let size=0;for(let i=0;i<es.length;i++)size+=+dfs(i,new Set());return {owner,occ,size};
 }
 function ownerSolve(n,es,M){
  const a=Array.from({length:n},()=>[]),rev=Array.from({length:n},()=>[]);
  es.forEach((e,i)=>{const u=M.owner[i];a[u]=e.filter(v=>v!==u);for(const v of a[u])rev[v].push(u);});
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
 function patterns(n,cap){
  const out=[];for(let k=0;k<3**n;k++){let x=k,p=[];for(let v=0;v<n;v++){const d=x%3;x=Math.floor(x/3);if(d)p.push([v,d-1]);}if(p.length<=cap)out.push({id:k,p});}return out;
 }
 function slack(n,es,p,cache){
  const ids=p.map(x=>x[0]),k=ids.join(":");
  if(cache.has(k))return cache.get(k);
  let yes=false;if(!ids.length)yes=matching(n,es).size===es.length;else for(const anchor of ids){const b=new Set(ids.filter(v=>v!==anchor));if(matching(n,es,b).size===es.length){yes=true;break;}}
  cache.set(k,yes);return yes;
 }
 function reduce(n,es,p){
  const pin=Array(n).fill(-1),map=Array(n).fill(-1),rep=[-1,-1];for(const [v,c] of p)pin[v]=c;
  let next=0;for(let v=0;v<n;v++){const c=pin[v];if(c<0)map[v]=next++;else{if(rep[c]<0)rep[c]=next++;map[v]=rep[c];}}
  const dedup=new Map();
  function add(e){let z=[...new Set(e)].sort((a,b)=>a-b);dedup.set(z.join(","),z);}
  for(const e of es)add(e.map(v=>map[v]));
  if(rep[0]>=0&&rep[1]>=0)add(rep);
  const rr=[...dedup.values()],single=rr.some(e=>e.length<2);
  return {n:next,rr,map,rep,single};
 }
 function solve(n,es,p,cache){
  const sc=slack(n,es,p,cache),R=reduce(n,es,p);
  if(R.single)return {decision:"no",reason:"singleton",slack:sc,valid:null};
  const M=matching(R.n,R.rr);
  if(M.size!==R.rr.length)return {decision:"unresolved",reason:"unmatchable",slack:sc,valid:null};
  const c=ownerSolve(R.n,R.rr,M);
  if(c===null)return {decision:"no",reason:"cycle",slack:sc,valid:null};
  const flip=p.length?(c[R.map[p[0][0]]]^p[0][1]):0;
  const a=R.map.map(v=>c[v]^flip);
  return {decision:"yes",reason:"cycle",slack:sc,valid:valid(es,a)&&p.every(([v,k])=>a[v]===k)};
 }
 function literal(n,es){
  const solutions=[];for(let m=0;m<2**n;m++){const a=Array.from({length:n},(_,i)=>(m>>i)&1);if(valid(es,a))solutions.push(m);}return solutions;
 }
 function exact(sol,p){return sol.some(m=>p.every(([v,c])=>((m>>v)&1)===c));}
 const pats={4:patterns(4,4),5:patterns(5,2),7:patterns(7,3)};
 const S={total:0,expected_yes:0,expected_no:0,slack_eligible:0,slack_failures:0,singleton_rejections:0,reduced_matchable:0,resolved:0,unresolved:0,resolved_beyond_slack:0,rematching_beyond_slack:0,resolved_yes:0,resolved_no:0,wrong:0,invalid_lifts:0,cohorts:{},foils:{},first_mismatch:null};
 const raw=["formula,n,m,pattern_order,truth,slack,decision,reason,valid"];
 function record(id,n,es){
  const sol=literal(n,es),cache=new Map(),co=S.cohorts[n]??={formulas:0,cases:0,slack:0,resolved:0,unresolved:0,beyond:0};
  co.formulas++;
  let truth="",cert="",dec="",why="",lift="";
  for(const {id:pid,p} of pats[n]){
   const e=exact(sol,p),r=solve(n,es,p,cache),resolved=r.decision!=="unresolved",correct=!resolved||(r.decision==="yes")===e;
   S.total++;S.expected_yes+=+e;S.expected_no+=+!e;S.slack_eligible+=+r.slack;
   if(r.slack&&!resolved)S.slack_failures++;
   S.singleton_rejections+=+(r.reason==="singleton");S.reduced_matchable+=+(r.reason==="cycle");
   S.resolved+=+resolved;S.unresolved+=+!resolved;S.resolved_beyond_slack+=+(resolved&&!r.slack);S.rematching_beyond_slack+=+(r.reason==="cycle"&&!r.slack);
   S.resolved_yes+=+(r.decision==="yes");S.resolved_no+=+(r.decision==="no");S.wrong+=+!correct;S.invalid_lifts+=+(r.decision==="yes"&&!r.valid);
   co.cases++;co.slack+=+r.slack;co.resolved+=+resolved;co.unresolved+=+!resolved;co.beyond+=+(resolved&&!r.slack);
   if(!S.first_mismatch&&(!correct||r.slack&&!resolved||r.decision==="yes"&&!r.valid))S.first_mismatch={id,pid,p,e,r};
   truth+=e?"1":"0";cert+=r.slack?"1":"0";dec+=r.decision==="yes"?"Y":r.decision==="no"?"N":"U";why+=r.reason==="singleton"?"S":r.reason==="cycle"?"C":"M";lift+=r.valid===null?"-":r.valid?"1":"0";
  }
  raw.push([id,n,es.length,`ternary-${n}-cap-${n===5?2:n===7?3:4}`,truth,cert,dec,why,lift].join(","));
 }
 for(const n of [4,5]){const t=triples(n);for(let m=0;m<2**t.length;m++)record(`n${n}:${m}`,n,t.filter((_,i)=>m&(1<<i)));}
 record("fano",7,fano);for(let i=0;i<7;i++)record(`fano-minus-${i}`,7,fano.filter((_,j)=>i!==j));const eq=fano.slice(1),neq=eq.concat([[0,1,3]]);record("fano-neq",7,neq);
 function projection(n,es,ports){
  const sol=literal(n,es),cache=new Map(),out=[];for(let m=0;m<2**ports.length;m++){
   const p=ports.map((v,i)=>[v,(m>>(ports.length-i-1))&1]),r=solve(n,es,p,cache);out.push({bits:p.map(x=>x[1]).join(""),exact:exact(sol,p),...r});
  }return out;
 }
 const k4=triples(4),pairs=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)pairs.push({ports:[i,j],rows:projection(4,k4,[i,j])});
 S.foils={k4_pairs:pairs,k4_triple:projection(4,k4,[0,1,2]),eq_pair:projection(7,eq,[0,1]),neq_pair:projection(7,neq,[0,3])};
 const k=S.foils;
 if(!k.k4_pairs.every(p=>p.rows.every(r=>r.exact))||!k.k4_triple.every(r=>r.exact===(r.bits!=="000"&&r.bits!=="111"))||!k.eq_pair.every(r=>r.exact===(r.bits[0]===r.bits[1]))||!k.neq_pair.every(r=>r.exact===(r.bits[0]!==r.bits[1])))S.first_mismatch??={foil:k};
 return {summary:S,raw:raw.join("\n")+"\n"};
};
const r=run();const out=JSON.stringify(r.summary,null,2)+'\n';
if(process.argv.includes('--check')){for(const [f,v] of [['SUMMARY.json',out],['RAW.csv',r.raw]])if(fs.readFileSync(path.join(__dirname,f),'utf8')!==v)throw Error('replay mismatch '+f);console.log('Replay matched both files.');}else console.log(out);
if(r.summary.first_mismatch)process.exitCode=1;
