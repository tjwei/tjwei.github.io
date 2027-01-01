/* The island and the square, for the playground. */
function rng(seed){let s=seed*7919+13;const f=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};for(let i=0;i<5;i++)f();return f}
/* Exact reasoning. Every possible island (colouring, what the traveller did) is run side by side; someone knows a thing if it holds on every island with the same history for them.
   c: 1 = red. way: none, public, two (at least two), whisper, awayred, awayblue, joke, named, hands. Returns the morning on which each leaves (null = never). */
function island(c,way){const N=c.length,F=1<<N,bit=(x,i)=>x>>i&1,cnt=x=>{let k=0;while(x){k+=x&1;x>>=1}return k},me=c.reduce((a,v,i)=>a|v<<i,0),red=c.indexOf(1),blue=c.indexOf(0),who=way==='awayred'?red:way==='awayblue'?blue:-1;
 const nat=way==='whisper'?F:who>=0||way==='joke'?2:1,ok=(x,n)=>{const k=cnt(x);if(way==='public')return k>=1;if(way==='two')return k>=2;if(way==='whisper')return k>=1||n===0;if(who>=0)return k>=1||n===0;if(way==='joke')return n===1||k>=1;if(way==='named')return bit(x,red);if(way==='hands')return k>=2;return true};
 const hear=(i,n)=>way==='whisper'?bit(n,i):who>=0?(i===who?0:n):0,an=way==='whisper'?F-1:who>=0?1:0;
 const X=[],M=[];for(let x=0;x<F;x++)for(let n=0;n<nat;n++)if(ok(x,n)){X.push(x);M.push(n)}const R=X.length;let at=-1;for(let q=0;q<R;q++)if(X[q]===me&&M[q]===an)at=q;if(at<0)return null;
 const H=Array.from({length:N},(_,i)=>{const h=new Int32Array(R);for(let q=0;q<R;q++)h[q]=(X[q]&~(1<<i))*2+hear(i,M[q]);return h}),gone=new Int32Array(R),day=Array(N).fill(null);let size=F*2;
 for(let d=1;d<=N+2;d++){const act=new Int32Array(R);for(let i=0;i<N;i++){const see=new Uint8Array(size);for(let q=0;q<R;q++)see[H[i][q]]|=1<<bit(X[q],i);for(let q=0;q<R;q++)if(see[H[i][q]]===2&&!(gone[q]>>i&1))act[q]|=1<<i}
  let any=false;for(let q=0;q<R;q++)if(act[q]){any=true;gone[q]|=act[q]}for(let i=0;i<N;i++)if(act[at]>>i&1)day[i]=d;if(!any)break;
  let top=0;for(let i=0;i<N;i++){const m=new Map();for(let q=0;q<R;q++){const k=H[i][q]*F+act[q];let v=m.get(k);if(v===undefined)m.set(k,v=m.size);H[i][q]=v}top=Math.max(top,m.size)}size=top+1}
 return day}
/* The square: speak once the share of speakers you can see reaches your threshold. friends = you only see your friends. */
function makeSquare(P,E,o={}){const N=P.length,p=Object.assign({mu:.3,sd:.12,bold:.05,friends:true,seed:1,asked:[]},o),r=rng(p.seed),A=Array.from({length:N},()=>[]);for(const[a,b]of E){A[a].push(b);A[b].push(a)}
 const gs=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.283185*r()),th=Array.from({length:N},()=>Math.max(.001,p.mu+p.sd*gs())),a=[...Array(N).keys()];for(let i=N-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}for(let j=0;j<Math.round(N*p.bold);j++)th[a[j]]=0;
 const V={p,N,A,th,on:th.map(t=>t<=0),first:th.map(t=>t<=0),round:0};for(const i of p.asked)V.on[i]=true;V.see=i=>p.friends?A[i].length?A[i].filter(j=>V.on[j]).length/A[i].length:0:V.on.filter(Boolean).length/N;
 V.ask=i=>{V.on[i]=true};V.step=()=>{const n=[];for(let i=0;i<N;i++)if(!V.on[i]&&V.see(i)>=th[i])n.push(i);for(const i of n)V.on[i]=true;if(n.length)V.round++;return n};V.run=()=>{while(V.step().length);return V};V.share=()=>V.on.filter(Boolean).length/N;return V}
if(typeof module!=='undefined')module.exports={island,makeSquare};
