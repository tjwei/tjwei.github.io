/* The village. Cats (1) and dogs (2) live on a grid, 0 is an empty plot. The story and the playground run this same code.
   want : a resident wants at least this share of neighbours of the same kind
   max  : and at most this share (1 = does not mind having only the same kind)
   picky: share of residents who have these wishes at all; the others are content anywhere
   anywhere: someone who finds no plot that suits takes any empty one instead of staying
   drift: chance per round that a content resident moves anyway (new job, new baby) */
function makeVillage(o={}){
const p=Object.assign({w:18,h:10,empty:.12,cats:.5,want:.3,max:1,picky:1,drift:0,seed:1,start:'mixed',anywhere:false},o),N=p.w*p.h;
let s=p.seed*7919+13;const rnd=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const NB=[];for(let i=0;i<N;i++){const x=i%p.w,y=(i/p.w)|0,q=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if((a||b)&&x+a>=0&&x+a<p.w&&y+b>=0&&y+b<p.h)q.push(i+a+b*p.w);NB.push(q)}
const n=Math.round(N*(1-p.empty)),nc=Math.round(n*p.cats);let g=new Uint8Array(N),id=new Int16Array(N).fill(-1);
// residents: kind and whether they have wishes
const R=[];for(let i=0;i<n;i++)R.push({k:i<nc?1:2,picky:true});shuffle(R.map((_,i)=>i)).forEach((i,j)=>{R[i].picky=j<Math.round(n*p.picky)});
const cells=shuffle([...Array(N).keys()]);if(p.start!=='mixed'){const f=[0,1,2].map(()=>[rnd()*6.28,.25+rnd()*.35,(rnd()-.5)*.9]),z=i=>p.start==='split'?i%p.w*100+i:f.reduce((a,[q,u,v])=>a+Math.sin(q+u*(i%p.w)+v*((i/p.w)|0)),0),c=[...Array(N).keys()].sort((a,b)=>z(a)-z(b)),e=new Set(cells.slice(0,N-n)),q=c.filter(i=>!e.has(i));q.forEach((c_,i)=>{id[c_]=i});if(p.start==='assigned')for(let z=0;z<p.w*p.h*.025;z++){const a=q[Math.floor(rnd()*q.length)],b=q[Math.floor(rnd()*q.length)];[id[a],id[b]]=[id[b],id[a]]}}else for(let i=0;i<n;i++)id[cells[i]]=i;
for(let c=0;c<N;c++)if(id[c]>=0)g[c]=R[id[c]].k;
const V={p,N,R,NB,round:0,moves:0};
V.share=(c,k,skip=-1)=>{let a=0,b=0;for(const j of NB[c])if(j!==skip&&g[j]){b++;if(g[j]===k)a++}return b?a/b:null};
V.ok=(c,r,skip=-1)=>{if(!r.picky)return true;const f=V.share(c,r.k,skip);return f===null||f>=p.want-1e-9&&f<=p.max+1e-9};
V.step=()=>{const list=shuffle([...Array(N).keys()].filter(c=>id[c]>=0)),mv=[];for(const c of list){const i=id[c];if(i<0)continue;const r=R[i],happy=V.ok(c,r),go=happy?rnd()<p.drift:true;if(!go)continue;
  const free=shuffle([...Array(N).keys()].filter(q=>id[q]<0));let t=free.find(q=>V.ok(q,r,c));if(t===undefined){if(!p.anywhere)continue;t=free[0]}g[t]=r.k;id[t]=i;g[c]=0;id[c]=-1;mv.push([i,c,t])}V.round++;V.moves+=mv.length;return mv};
V.stats=()=>{let a=0,m=0,un=0,alone=0;for(let c=0;c<N;c++)if(id[c]>=0){const r=R[id[c]],f=V.share(c,r.k);if(f!==null){a+=f;m++;if(f===1)alone++}if(!V.ok(c,r))un++}return{same:a/m,unhappy:un/n,only:alone/n}};
V.grid=()=>g;V.ids=()=>id;V.snap=()=>Int16Array.from(id);V.rnd=rnd;V.n=n;
V.run=(T=60)=>{for(let i=0;i<T;i++)if(!V.step().length&&!p.drift)break;return V};
V.set=q=>{Object.assign(p,q);if(q.picky!==undefined)shuffle(R.map((_,i)=>i)).forEach((i,j)=>{R[i].picky=j<Math.round(n*p.picky)})};
return V}
/* Friends instead of houses: n people (even = cat, odd = dog), k friends each on average.
   want : wants at least this share of friends of the same kind; churn: chance per round that a content person swaps one friend anyway
   hide : chance that a suggested person of the other kind is skipped by the list, whatever the person wants */
function makeFriends(o={}){const p=Object.assign({n:60,k:6,want:0,churn:.1,hide:0,seed:1},o),N=p.n;let s=p.seed*7919+13;const rnd=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const A=Array.from({length:N},()=>new Set()),kind=i=>i%2;let m=0;while(m<N*p.k/2){const a=Math.floor(rnd()*N),b=Math.floor(rnd()*N);if(a!==b&&!A[a].has(b)){A[a].add(b);A[b].add(a);m++}}
const V={p,A,N,kind,round:0};V.share=i=>{let a=0;for(const j of A[i])if(kind(j)===kind(i))a++;return A[i].size?a/A[i].size:null};
V.step=()=>{for(let q=0;q<N;q++){const i=Math.floor(rnd()*N),f=V.share(i);if(f===null)continue;const un=f<p.want-1e-9;if(!un&&rnd()>=p.churn)continue;const F=[...A[i]],D=un?F.filter(j=>kind(j)!==kind(i)):F,d=D[Math.floor(rnd()*D.length)];if(A[d].size<2)continue;
 let c=-1;for(let y=0;y<60&&c<0;y++){const z=Math.floor(rnd()*N);if(z===i||A[i].has(z)||kind(z)!==kind(i)&&rnd()<p.hide)continue;c=z}if(c<0)continue;A[i].delete(d);A[d].delete(i);A[i].add(c);A[c].add(i)}V.round++};
V.stats=()=>{let a=0,e=0,m=0,un=0,alone=0;for(let i=0;i<N;i++){const f=V.share(i);if(f===null)continue;m++;a+=f;if(f===1)alone++;if(f<p.want-1e-9)un++}return{same:a/m,unhappy:un/N,only:alone/N}};
V.edges=()=>{const e=[];A.forEach((q,i)=>{for(const j of q)if(j>i)e.push([i,j])});return e};V.set=q=>Object.assign(p,q);V.run=T=>{for(let i=0;i<T;i++)V.step();return V};return V}
if(typeof module!=='undefined')module.exports={makeVillage,makeFriends};
