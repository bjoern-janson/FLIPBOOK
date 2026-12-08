// FLIPBOOK research prototype. See investigations/FB-011/PROTOCOL.md.
"use strict";
module.exports=(function makeSolver(){
  const GLOBAL={},LOCAL={};
  class Budget{
    constructor(cap){this.cap=cap;this.total=0;this.local=null;this.phases={};}
    use(p,k=1){
      if(k<0||!Number.isSafeInteger(k))throw Error("bad work charge");
      const end=this.local===null?this.cap:Math.min(this.cap,this.local);
      const q=Math.min(k,Math.max(0,end-this.total));
      this.total+=q;this.phases[p]=(this.phases[p]||0)+q;
      if(q!==k)throw this.local!==null&&this.local<this.cap?LOCAL:GLOBAL;
    }
  }
  function validate(f,b){
    if(!f||!Number.isInteger(f.n)||f.n<0||f.n>=1073741824||!Array.isArray(f.clauses)||!Array.isArray(f.pins??[]))throw Error("expected {n, clauses, pins?}");
    const n=f.n,es=[],pins=f.pins??[],seen=new Set();
    b.use("prepare",1);
    for(const e of f.clauses){
      b.use("prepare",4);
      if(!Array.isArray(e)||e.length!==3||new Set(e).size!==3||e.some(v=>!Number.isInteger(v)||v<0||v>=n))throw Error("each clause must contain three distinct zero-based variable IDs");
      es.push(e.map(v=>2*v));
    }
    for(const p of pins){
      b.use("prepare",3);
      if(!Array.isArray(p)||p.length!==2||!Number.isInteger(p[0])||p[0]<0||p[0]>=n||![0,1].includes(p[1])||seen.has(p[0]))throw Error("pins must be unique [variable,0|1] pairs");
      seen.add(p[0]);
    }
    return {n,es,pins};
  }
  function check(f,a,b){
    b.use("verify",f.n);
    let ok=a.length===f.n&&a.every(x=>x===0||x===1);
    for(const e of f.clauses){b.use("verify",e.length);if(!e.some(v=>a[v]!==a[e[0]]))ok=false;}
    for(const [v,c] of f.pins??[]){b.use("verify");if(a[v]!==c)ok=false;}
    return ok;
  }
  function dpll(n,es,pins,b,s){
    const P="search";b.use(P,2*n);
    const a=new Int8Array(n).fill(-1),adj=Array.from({length:n},()=>[]),trail=[];
    for(let i=0;i<es.length;i++)for(const l of es[i]){b.use(P);adj[l>>1].push(i);}
    function assign(v,c){b.use(P);if(a[v]>=0)return a[v]===c;a[v]=c;trail.push(v);return true;}
    function undo(p){while(trail.length>p){b.use(P);a[trail.pop()]=-1;}}
    function info(e){
      let z=false,o=false,unknown=0,last=-1;
      for(const l of e){b.use(P);const v=l>>1;if(a[v]<0){unknown++;last=l;}else if((a[v]^(l&1))===0)z=true;else o=true;}
      return {sat:z&&o,z,o,unknown,last};
    }
    function propagate(p){
      for(let q=p;q<trail.length;q++){
        b.use(P);
        for(const i of adj[trail[q]]){
          b.use(P);const t=info(es[i]);if(t.sat)continue;
          if(!t.unknown)return false;
          if(t.unknown===1&&(t.z||t.o)){
            s.forces++;if(!assign(t.last>>1,(t.z?1:0)^(t.last&1)))return false;
          }
        }
      }
      return true;
    }
    function dfs(){
      s.nodes++;b.use(P,n+1);
      const score=new Int32Array(n);let open=false;
      for(const e of es){
        const t=info(e);if(t.sat)continue;if(!t.unknown)return null;open=true;
        for(const l of e){b.use(P);if(a[l>>1]<0)score[l>>1]++;}
      }
      if(!open){b.use(P,n);return Array.from(a,x=>x<0?0:x);}
      let v=-1;
      for(let i=0;i<n;i++){b.use(P);if(a[i]<0&&score[i]>0&&(v<0||score[i]>score[v]))v=i;}
      if(v<0)throw Error("open formula with no branch variable");
      const p=trail.length;
      for(const c of [0,1]){
        s.branches++;if(assign(v,c)&&propagate(p)){const w=dfs();if(w!==null)return w;}undo(p);
      }
      return null;
    }
    for(const [v,c] of pins)if(!assign(v,c))return null;
    if(!pins.length&&es.length)assign(es[0][0]>>1,0);
    if(!propagate(0))return null;
    return dfs();
  }
  function reduce(n,es,pins,b,s){
    const P="reduce";b.use(P,3*n);
    const parent=Array.from({length:n},(_,i)=>i),size=Array(n).fill(1),par=Array(n).fill(0);
    function find(v){let c=0;b.use(P);while(parent[v]!==v){b.use(P);c^=par[v];v=parent[v];}return [v,c];}
    function join(u,v,p){
      let [a,x]=find(u),[d,y]=find(v);b.use(P);
      if(a===d)return (x^y)===p?0:-1;
      if(size[a]<size[d])[a,d]=[d,a];
      b.use(P,3);parent[d]=a;par[d]=x^y^p;size[a]+=size[d];return 1;
    }
    if(pins.length){const [u,c]=pins[0];for(let i=1;i<pins.length;i++){b.use(P);const j=join(u,pins[i][0],c^pins[i][1]);if(j<0)return null;if(j)s.pinMerges++;}}
    let rr;
    for(;;){
      s.reductionPasses++;let changed=false;const seen=new Map();
      for(const e of es){
        b.use(P);const m=new Map();let taut=false;
        for(const l of e){b.use(P);const [v,c]=find(l>>1),t=c^(l&1);if(m.has(v)&&m.get(v)!==t){taut=true;break;}m.set(v,t);}
        if(taut){s.tautologies++;continue;}
        b.use(P,m.size);const z=[...m.entries()].sort((a,d)=>{b.use(P);return a[0]-d[0];});
        if(z.length<2)return null;
        if(z.length===2){
          const k=join(z[0][0],z[1][0],1^z[0][1]^z[1][1]);if(k<0)return null;
          if(k){changed=true;s.binaryMerges++;}continue;
        }
        const flip=z[0][1];b.use(P,z.length);
        const c=z.map(([v,t])=>2*v+(t^flip)),key=c.join(",");
        if(seen.has(key))s.duplicates++;else seen.set(key,c);
      }
      if(!changed){rr=[...seen.values()];break;}
    }
    const ids=new Map(),map=[];let next=0;
    for(let i=0;i<n;i++){b.use(P);const [v,c]=find(i);if(!ids.has(v))ids.set(v,next++);map.push(2*ids.get(v)+c);}
    const clauses=rr.map(e=>{b.use(P,e.length);return e.map(l=>2*ids.get(l>>1)+(l&1));});
    return {n:next,es:clauses,map};
  }
  function blocks(n,es,b){
    const P="decompose";b.use(P,4*n);
    const adj=Array.from({length:n},()=>[]),edges=[],index=new Map(),first=[];
    function edge(u,v){b.use(P);if(u>v)[u,v]=[v,u];const k=u+","+v;if(index.has(k))return index.get(k);
      const i=edges.length;edges.push([u,v]);index.set(k,i);adj[u].push([v,i]);adj[v].push([u,i]);return i;}
    for(const e of es){const vs=e.map(l=>l>>1);b.use(P,vs.length);let f=-1;for(let i=0;i<vs.length;i++)for(let j=i+1;j<vs.length;j++){const h=edge(vs[i],vs[j]);if(f<0)f=h;}first.push(f);}
    b.use(P,edges.length);
    const time=Array(n).fill(-1),low=Array(n).fill(-1),stack=[],parts=[],edgeBlock=Array(edges.length).fill(-1);let tick=0;
    function flush(stop){const B={vs:new Set(),ids:[]};let h;do{b.use(P,3);h=stack.pop();edgeBlock[h]=parts.length;edges[h].forEach(v=>B.vs.add(v));}while(h!==stop);parts.push(B);}
    function dfs(u,p){b.use(P);time[u]=low[u]=tick++;for(const [v,h] of adj[u]){b.use(P);if(h===p)continue;if(time[v]<0){stack.push(h);dfs(v,h);low[u]=Math.min(low[u],low[v]);if(low[v]>=time[u])flush(h);}else if(time[v]<time[u]){stack.push(h);low[u]=Math.min(low[u],time[v]);}}}
    for(let u=0;u<n;u++){b.use(P);if(time[u]<0)dfs(u,-1);}
    for(let i=0;i<es.length;i++){b.use(P);parts[edgeBlock[first[i]]].ids.push(i);}
    const out=[];
    for(const p of parts){b.use(P);if(!p.ids.length)continue;
      b.use(P,p.vs.size);const vs=[...p.vs].sort((a,d)=>{b.use(P);return a-d;});const ids=new Map(vs.map((v,i)=>[v,i]));
      b.use(P,vs.length);const ee=p.ids.map(i=>{b.use(P,es[i].length);return es[i].map(l=>2*ids.get(l>>1)+(l&1));});out.push({vs,es:ee});
    }
    return out;
  }
  function matching(n,es,b){
    const P="match";b.use(P);
    if(es.length>n)return null;
    b.use(P,2*n+es.length);
    const occ=Array(n).fill(-1),owner=Array(es.length).fill(-1),seen=new Int32Array(n);
    function dfs(i,stamp){
      b.use(P);
      for(const l of es[i]){b.use(P);const v=l>>1;if(seen[v]===stamp)continue;seen[v]=stamp;if(occ[v]<0||dfs(occ[v],stamp)){b.use(P,2);occ[v]=i;owner[i]=v;return true;}}
      return false;
    }
    for(let i=0;i<es.length;i++)if(!dfs(i,i+1))return null;return owner;
  }
  function cycles(n,es,owner,b){
    const P="cycle";b.use(P,6*n);
    const a=Array.from({length:n},()=>[]),rev=Array.from({length:n},()=>[]);
    for(let i=0;i<es.length;i++){
      const e=es[i],u=owner[i];let su=-1;
      for(const l of e){b.use(P);if((l>>1)===u)su=l&1;}
      for(const l of e){b.use(P);const v=l>>1;if(v!==u){const p=1^su^(l&1);a[u].push([v,p]);rev[v].push([u,p]);}}
    }
    const seen=new Uint8Array(n),order=[],comp=Array(n).fill(-1),scc=[];
    function dfs(u){b.use(P);if(seen[u])return;seen[u]=1;for(const [v] of a[u]){b.use(P);dfs(v);}order.push(u);}
    for(let u=0;u<n;u++)dfs(u);
    function back(u,k){b.use(P);if(comp[u]>=0)return;comp[u]=k;scc[k].push(u);for(const [v] of rev[u]){b.use(P);back(v,k);}}
    for(let i=order.length-1;i>=0;i--){b.use(P);if(comp[order[i]]<0){scc.push([]);back(order[i],scc.length-1);}}
    function cycle(vs){
      for(const start of vs){
        b.use(P);const path=[start],bits=[],on=new Set(path);
        function visit(u,p){
          b.use(P);for(const [v,t] of a[u]){
            b.use(P);if(comp[v]!==comp[start])continue;
            if(v===start){if(path.length>=2&&(p^t)===0){b.use(P,2*path.length);return {vs:path.slice(),bits:bits.concat(t)};}}
            else if(v>=start&&!on.has(v)){
              b.use(P,3);on.add(v);path.push(v);bits.push(t);
              const c=visit(v,p^t);if(c)return c;
              b.use(P,3);on.delete(v);path.pop();bits.pop();
            }
          }
          return null;
        }
        const c=visit(start,0);if(c)return c;
      }
      return null;
    }
    const color=Array(n).fill(-1),q=[];
    for(const vs of scc){
      let terminal=true;
      for(const u of vs){b.use(P);for(const [v] of a[u]){b.use(P);if(comp[u]!==comp[v])terminal=false;}}
      if(!terminal)continue;
      if(vs.length===1&&!a[vs[0]].length){b.use(P);color[vs[0]]=0;q.push(vs[0]);continue;}
      const c=cycle(vs);if(!c)return null;
      let p=0;for(let i=0;i<c.vs.length;i++){b.use(P);color[c.vs[i]]=p;q.push(c.vs[i]);p^=c.bits[i];}
      if(p!==0)throw Error("invalid zero-parity cycle");
    }
    for(let i=0;i<q.length;i++){b.use(P);for(const [u,t] of rev[q[i]]){b.use(P);if(color[u]<0){color[u]=color[q[i]]^t;q.push(u);}}}
    b.use(P,n);if(color.some(v=>v<0))throw Error("incomplete directed witness");
    return color;
  }
  function attempt(n,es,b,s){
    s.shortcutAttempts++;
    const allowance=Math.min(4096,Math.floor((b.cap-b.total)/4));
    if(allowance<1){s.shortcutCutoffs++;return {fallback:true};}
    b.local=b.total+allowance;
    try{
      const M=matching(n,es,b);if(M===null){s.shortcutUnmatched++;return {fallback:true};}
      s.shortcutMatched++;const a=cycles(n,es,M,b);
      if(a===null)s.shortcutNo++;else s.shortcutYes++;
      return {fallback:false,a};
    }catch(e){if(e!==LOCAL)throw e;s.shortcutCutoffs++;return {fallback:true};}
    finally{b.local=null;}
  }
  function hybrid(n,es,pins,b,s,arm){
    const R=reduce(n,es,pins,b,s);if(R===null)return null;
    const B=blocks(R.n,R.es,b);s.blocks=B.length;
    const local=[];
    for(const x of B){
      let a;
      if(arm==="C"){const t=attempt(x.vs.length,x.es,b,s);a=t.fallback?dpll(x.vs.length,x.es,[],b,s):t.a;}
      else a=dpll(x.vs.length,x.es,[],b,s);
      if(a===null)return null;local.push({...x,a});
    }
    const P="glue";b.use(P,2*R.n+local.length);
    const membership=Array.from({length:R.n},()=>[]),color=Array(R.n).fill(-1),queued=new Uint8Array(local.length);
    for(let i=0;i<local.length;i++)for(const v of local[i].vs){b.use(P);membership[v].push(i);}
    for(let root=0;root<local.length;root++){
      b.use(P);if(queued[root])continue;const q=[[root,-1]];queued[root]=1;
      for(let h=0;h<q.length;h++){
        b.use(P);const [j,portal]=q[h],x=local[j];let flip=0;
        if(portal>=0){b.use(P,x.vs.length);flip=color[portal]^x.a[x.vs.indexOf(portal)];}
        for(let i=0;i<x.vs.length;i++){
          b.use(P);const v=x.vs[i],c=x.a[i]^flip;
          if(color[v]>=0){if(color[v]!==c)throw Error("inconsistent articulation lift");continue;}
          color[v]=c;for(const k of membership[v]){b.use(P);if(!queued[k]){queued[k]=1;q.push([k,v]);}}
        }
      }
    }
    b.use(P,R.n);for(let i=0;i<R.n;i++)if(color[i]<0)color[i]=0;
    b.use(P,n);const a=R.map.map(l=>color[l>>1]^(l&1));
    if(pins.length){const flip=a[pins[0][0]]^pins[0][1];b.use(P,n);for(let i=0;i<n;i++)a[i]^=flip;}
    return a;
  }
  function solve(f,arm="A",cap=120000){
    if(!["A","B","C"].includes(arm)||!Number.isSafeInteger(cap)||cap<1)throw Error("invalid arm or budget");
    const b=new Budget(cap),s={nodes:0,branches:0,forces:0,pinMerges:0,binaryMerges:0,reductionPasses:0,tautologies:0,duplicates:0,blocks:0,shortcutAttempts:0,shortcutMatched:0,shortcutYes:0,shortcutNo:0,shortcutUnmatched:0,shortcutCutoffs:0};
    function result(verdict,witness,valid,reason){return {arm,verdict,witness,valid,reason,work:b.total,phases:b.phases,stats:s};}
    try{
      const {n,es,pins}=validate(f,b);
      const a=arm==="A"?dpll(n,es,pins,b,s):hybrid(n,es,pins,b,s,arm);
      if(a===null)return result("NO",null,null,"decided");
      return result("YES",a,check(f,a,b),"decided");
    }catch(e){if(e===GLOBAL)return result("UNKNOWN",null,null,"work-cap");throw e;}
  }
  return {solve};
})();
