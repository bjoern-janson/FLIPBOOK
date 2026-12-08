// Node.js, no dependencies. Recompute and verify the checked-in evidence.
const fs=require('node:fs');
const path=require('node:path');
const run=function run() {
  const cases=[];
  const triples=[];
  for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)for(let k=j+1;k<5;k++)triples.push([i,j,k]);
  for(let m=0;m<1<<triples.length;m++)cases.push({id:`5:${m}`,n:5,edges:triples.filter((_,i)=>m&(1<<i))});
  const fano=[[0,1,2],[0,3,4],[0,5,6],[1,3,5],[1,4,6],[2,3,6],[2,4,5]];
  cases.push({id:"fano",n:7,edges:fano});
  for(let i=0;i<7;i++)cases.push({id:`fano-minus-${i}`,n:7,edges:fano.filter((_,j)=>i!==j)});
  const summary={cases:cases.length,exhaustive_five_vertex:1024,agreement:0,one_read_feasible:0,two_read_feasible:0,five_vertex_one_read_feasible:0,five_vertex_two_read_feasible:0,pairwise_all_distinguishable:0,first_mismatch:null,fano:[]};
  const rows=["case,nae_feasible,one_read_feasible,two_read_feasible,all_pairs_distinguishable"];
  for(const {id,n,edges} of cases) {
    let nae=false,one=false,two=false;
    for(let m=0;m<1<<n;m++){
      if(edges.every(e=>{let s=e.reduce((t,v)=>t+((m>>v)&1),0);return s!==0&&s!==3;})){nae=true;break;}
    }
    const bank=Array.from({length:Math.ceil(Math.log2(n))},(_,j)=>Array.from({length:n},(_,i)=>(i>>j)&1));
    function decodable(states,budget){
      if(states.length<=1)return true;
      if(!budget)return false;
      for(const probe of bank){
        const zero=states.filter(v=>probe[v]===0),ones=states.filter(v=>probe[v]===1);
        if(zero.length&&ones.length&&decodable(zero,budget-1)&&decodable(ones,budget-1))return true;
      }
      return false;
    }
    let pairs=true;
    for(let u=0;u<n;u++)for(let v=u+1;v<n;v++)pairs=pairs&&decodable([u,v],1);
    const modes=edges.concat(Array.from({length:n},(_,v)=>[v]));
    function feasible(budget){
      for(let m=0;m<1<<n;m++){
        let ok=true;
        for(const e of modes){
          for(let b=0;b<2;b++)if(!decodable(e.filter(v=>((m>>v)&1)===b),budget)){ok=false;break;}
          if(!ok)break;
        }
        if(ok)return true;
      }
      return false;
    }
    one=feasible(1);two=feasible(2);
    const ok=nae===one&&two&&pairs;
    if(ok)summary.agreement++;else if(!summary.first_mismatch)summary.first_mismatch={id,n,edges,nae,one,two,pairs};
    summary.one_read_feasible+=+one;summary.two_read_feasible+=+two;summary.pairwise_all_distinguishable+=+pairs;
    if(n===5){summary.five_vertex_one_read_feasible+=+one;summary.five_vertex_two_read_feasible+=+two;}
    else summary.fano.push({id,nae,one,two,pairs});
    rows.push([id,+nae,+one,+two,+pairs].join(","));
  }
  return {summary,raw:rows.join("\n")+"\n"};
};
const result=run();
const output=JSON.stringify(result.summary,null,2)+'\n';
if(process.argv.includes('--check')){
 for(const [name,value] of [['SUMMARY.json',output],['RAW.csv',result.raw]])if(fs.readFileSync(path.join(__dirname,name),'utf8')!==value)throw Error('replay mismatch '+name);
 console.log('Replay matched both files.');
}else console.log(output);
if(result.summary.first_mismatch)process.exitCode=1;
