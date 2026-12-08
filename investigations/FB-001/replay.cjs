// Node.js, no dependencies. Recompute and verify the checked-in evidence.
const fs = require('node:fs');
const path = require('node:path');
const run = function run() {
  const n=5, edges=[];
  for(let u=0;u<n;u++)for(let v=u+1;v<n;v++)edges.push([u,v]);
  const parts=[];
  function gen(p,max) {
    if(p.length===n){parts.push(p);return;}
    for(let i=0;i<=max+1;i++)gen([...p,i],Math.max(max,i));
  }
  gen([0],0);
  const encoders=parts.slice().sort((a,b)=>Math.max(...a)-Math.max(...b)||a.join("").localeCompare(b.join("")));
  // Independent ordinary graph coloring, from adjacency only.
  function chromatic(mask) {
    const adj=Array.from({length:n},()=>[]);
    for(let i=0;i<edges.length;i++)if(mask&(1<<i)){const [u,v]=edges[i];adj[u].push(v);adj[v].push(u);}
    for(let k=1;k<=n;k++){
      const c=Array(n).fill(-1);
      function assign(v){if(v===n)return true;for(let j=0;j<k;j++){if(adj[v].some(u=>c[u]===j))continue;c[v]=j;if(assign(v+1))return true;c[v]=-1;}return false;}
      if(assign(0))return k;
    }
    throw Error("unreachable");
  }
  const banks=parts.map(p=>Array.from({length:3},(_,bit)=>p.map(x=>(x>>bit)&1)));
  function exactOracle(modes,bank){
    // b=-1. Enumerate all unlabeled encoders, reserving base code -1.
    // Check decoder branches literally: every cell must be singleton, or
    // have some permitted binary read whose two result cells are singletons.
    for(const enc of encoders){
      let feasible=true;
      for(const mode of modes){
        const groups=new Map();
        for(const x of mode){const label=x===-1?-1:enc[x];if(!groups.has(label))groups.set(label,[]);groups.get(label).push(x);}
        for(const cell of groups.values()){
          if(cell.length<=1)continue;
          if(!bank.some(read=>{
            const values=new Set(cell.map(x=>x===-1?0:read[x]));
            return values.size===cell.length;
          })){feasible=false;break;}
        }
        if(!feasible)break;
      }
      if(feasible)return 2+Math.max(...enc); // alphabet incl. base
    }
    throw Error("unreachable");
  }
  const cache=Array.from({length:1<<edges.length},(_,mask)=>chromatic(mask));
  let summary={vertices:n,graphs:cache.length,partitions:parts.length,graph_partition_pairs:0,agreement:0,static_3_colorable:0,static_two_bit_archive:0,full_address_one_bit_archive:0,min_alphabet_histogram:{},first_mismatch:null,partitions_order:parts.map(p=>p.join("")),edge_order:edges};
  const raw=["graph_mask,expected_alphabet_by_partition,oracle_alphabet_by_partition"];
  for(let mask=0;mask<cache.length;mask++){
    let modes=Array.from({length:n},(_,i)=>[-1,i]);
    for(let i=0;i<edges.length;i++)if(mask&(1<<i))modes.push([-1,...edges[i]]);
    if(cache[mask]<=3)summary.static_3_colorable++;
    // One-block bank has only constant reads; equivalent to no reads.
    let a="",b="";
    for(let j=0;j<parts.length;j++){
      const p=parts[j];let residual=0;
      for(let i=0;i<edges.length;i++){const [u,v]=edges[i];if((mask&(1<<i))&&p[u]===p[v])residual|=1<<i;}
      const expect=1+cache[residual],actual=exactOracle(modes,banks[j]);
      a+=expect;b+=actual;
      summary.graph_partition_pairs++;
      if(actual===expect)summary.agreement++;else if(!summary.first_mismatch)summary.first_mismatch={mask,partition:p,expect,actual};
      summary.min_alphabet_histogram[actual]=(summary.min_alphabet_histogram[actual]||0)+1;
      if(j===0&&actual<=4)summary.static_two_bit_archive++;
      if(new Set(p).size===n&&actual===2)summary.full_address_one_bit_archive++;
    }
    raw.push(`${mask},${a},${b}`);
  }
  return {summary,raw:raw.join("\n")+"\n"};
};
const result = run();
const output = JSON.stringify(result.summary,null,2)+'\n';
if(process.argv.includes('--check')){
 for(const [name,value] of [['SUMMARY.json',output],['RAW.csv',result.raw]]){
  if(fs.readFileSync(path.join(__dirname,name),'utf8')!==value)throw Error('replay mismatch '+name);
 }
 console.log('Replay matched both files.');
}else console.log(output);
if(result.summary.first_mismatch)process.exitCode=1;
