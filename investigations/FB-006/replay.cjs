// Node.js, no dependencies.
const fs=require('node:fs');const path=require('node:path');
const run=function run(){
 const fano=[[0,1,2],[0,3,4],[0,5,6],[1,3,5],[1,4,6],[2,3,6],[2,4,5]];
 const valid=(es,a)=>es.every(([x,y,z])=>a[x]!==a[y]||a[y]!==a[z]);
 function brute(n,es){for(let m=0;m<2**n;m++)if(es.every(([a,b,c])=>((m>>a)&1)!==((m>>b)&1)||((m>>b)&1)!==((m>>c)&1)))return true;return false;}
 function pop(x){let s=0;while(x){x&=x-1;s++;}return s;}
 function match(n,es){let occ=Array(n).fill(-1),owners=Array(es.length).fill(-1);function dfs(i,seen){for(const v of es[i]){if(seen.has(v))continue;seen.add(v);if(occ[v]<0||dfs(occ[v],seen)){occ[v]=i;owners[i]=v;return true;}}return false;}let size=0;for(let i=0;i<es.length;i++)size+=+dfs(i,new Set());const C=new Set(),U=new Set(),q=[];for(let i=0;i<es.length;i++)if(owners[i]<0){C.add(i);q.push(i);}for(let p=0;p<q.length;p++)for(const v of es[q[p]])if(!U.has(v)){U.add(v);const c=occ[v];if(c>=0&&!C.has(c)){C.add(c);q.push(c);}}return {size,def:es.length-size,coreV:U.size,coreE:C.size};}
 let seed=3383;function rng(k){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%k;}
 function shuffle(a){for(let i=a.length-1;i>0;i--){let j=rng(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
 const S={families:0,matching_runs:0,matching_pass:0,literal_small:0,literal_agreement:0,hall_checked_subsets:0,hall_violations_proper:0,positive_witnesses:0,negative_fano_assignments:128,negative_fano_colorable:brute(7,fano),largest_core:0,first_mismatch:null,rows:[]};
 const raw=["family,ring_vertices,total_vertices,clauses,matching,deficiency,core_vertices,core_clauses,matching_trials_pass,literal_verdict,expected,proper_subset_count,proper_hall_failures"];
 for(const k of [6,8,10,12,16,24,32,64,128,256,512])for(const neg of [false,true]){
  const n=k+(neg?7:0),off=neg?7:0,ring=Array.from({length:k},(_,i)=>[off+i,off+(i+1)%k,off+(i+2)%k]);
  const es=neg?fano.concat(ring,[[0,7,8]]):ring.concat([[0,2,3]]);
  const a=Array.from({length:n},(_,i)=>i%2),expected=!neg;
  let good=0,base=null;
  for(let trial=0;trial<9;trial++){
   const perm=trial?shuffle(Array.from({length:n},(_,i)=>i)):Array.from({length:n},(_,i)=>i);
   let ee=es.map(e=>e.map(v=>perm[v]));if(trial){ee=shuffle(ee);ee=ee.map(e=>shuffle(e));}
   const r=match(n,ee);if(!base)base=r;S.matching_runs++;if(r.def===1&&r.coreV===n&&r.coreE===es.length){S.matching_pass++;good++;}else if(!S.first_mismatch)S.first_mismatch={neg,k,trial,r};
  }
  if(!neg){if(valid(es,a))S.positive_witnesses++;else if(!S.first_mismatch)S.first_mismatch={neg,k,witness:false};}
  let exact="skipped";if(n<=16){exact=brute(n,es);S.literal_small++;S.literal_agreement+=+(exact===expected);if(exact!==expected&&!S.first_mismatch)S.first_mismatch={neg,k,exact,expected};}
  let count=0,bad=0;
  if(es.length<=17){
   const masks=es.map(e=>e.reduce((m,v)=>m|(1<<v),0)),lim=1<<es.length,unions=new Int32Array(lim);
   for(let m=1;m<lim-1;m++){let low=m&-m;unions[m]=unions[m^low]|masks[31-Math.clz32(low)];count++;if(pop(unions[m])<pop(m))bad++;}
   S.hall_checked_subsets+=count;S.hall_violations_proper+=bad;if(bad&&!S.first_mismatch)S.first_mismatch={neg,k,bad};
  }
  S.families++;S.largest_core=Math.max(S.largest_core,base.coreV);
  S.rows.push({family:neg?"fano-ring":"ring",ring:k,total:n,clauses:es.length,deficiency:base.def,core:base.coreV,matched:base.size,expected,exact,good});
  raw.push([neg?"fano-ring":"ring",k,n,es.length,base.size,base.def,base.coreV,base.coreE,good,exact,+expected,count,bad].join(","));
 }
 return {summary:S,raw:raw.join("\n")+"\n"};
};
const r=run();const out=JSON.stringify(r.summary,null,2)+'\n';
if(process.argv.includes('--check')){for(const [f,v] of [['SUMMARY.json',out],['RAW.csv',r.raw]])if(fs.readFileSync(path.join(__dirname,f),'utf8')!==v)throw Error('replay mismatch '+f);console.log('Replay matched both files.');}else console.log(out);
if(r.summary.first_mismatch)process.exitCode=1;
