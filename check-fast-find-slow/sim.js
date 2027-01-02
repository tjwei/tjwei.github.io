/* The computing behind the story and the playground: seating, searching, the OR gadget, the walking game, signs, primes. */
const PN=(()=>{
const rng=s=>{s=(s*2654435761)>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}};
const adj=(n,E)=>{const A=Array.from({length:n},()=>[]);for(const[a,b]of E){A[a].push(b);A[b].push(a)}return A};
const bad=(E,c)=>E.filter(([a,b])=>c[a]>=0&&c[a]===c[b]);
// try every seating in turn, like an odometer; step(k) does k tries
const brute=(n,E,k)=>{const c=Array(n).fill(0);let t=0,done=null;const ok=()=>{for(let i=0;i<E.length;i++)if(c[E[i][0]]===c[E[i][1]])return false;return true};return{c,get t(){return t},get done(){return done},step(m){while(m-->0&&done===null){t++;if(ok()){done=true;break}let i=n-1;while(i>=0&&++c[i]===k)c[i--]=0;if(i<0)done=false}return done}}};
// think first: seat the guest with the fewest tables left; counts how many times somebody is seated
const smart=(n,E,k,cap=1e7)=>{const A=adj(n,E),c=Array(n).fill(-1),f=Array(n).fill((1<<k)-1),pc=x=>(x&1)+(x>>1&1)+(x>>2&1)+(x>>3&1);let t=0;
 const go=(d,top)=>{if(d===n)return true;let b=-1,bs=99;for(let i=0;i<n;i++)if(c[i]<0){const q=pc(f[i])*100-A[i].length;if(b<0||q<bs){bs=q;b=i}}for(let v=0;v<Math.min(k,top+1);v++)if(f[b]>>v&1){if(++t>cap)return false;c[b]=v;const ch=[];let die=false;for(const j of A[b])if(c[j]<0&&f[j]>>v&1){f[j]&=~(1<<v);ch.push(j);if(!f[j])die=true}if(!die&&go(d+1,Math.max(top,v+1)))return true;for(const j of ch)f[j]|=1<<v;c[b]=-1;if(t>cap)return false}return false};
 const ok=go(0,0);return{ok,t,c}};
// guests on a loose grid, quarrels between neighbours; plant = a seating exists for sure
const party=(n,k,plant,r,W=760,H=640,gap=52)=>{const cols=Math.ceil(Math.sqrt(n*W/H)),rows=Math.ceil(n/cols),P=[];for(let i=0;i<n;i++){const y=i/cols|0,m=y===rows-1?n-cols*(rows-1):cols,x=i%cols;P.push([W*(x+.5+(y%2?.16:-.16)+(r()-.5)*.3)/m,H*(y+.5+(r()-.5)*.3)/rows])}
 const s=P.map(()=>Math.floor(r()*k)),C=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){if(plant&&s[i]===s[j])continue;const[a,b]=[P[i],P[j]],d=Math.hypot(a[0]-b[0],a[1]-b[1]);let free=true;for(let q=0;q<n&&free;q++)if(q!==i&&q!==j){const t=Math.max(0,Math.min(1,((P[q][0]-a[0])*(b[0]-a[0])+(P[q][1]-a[1])*(b[1]-a[1]))/d/d));if(Math.hypot(a[0]+t*(b[0]-a[0])-P[q][0],a[1]+t*(b[1]-a[1])-P[q][1])<gap)free=false}if(free)C.push([d*(1+.5*r()),i,j])}
 C.sort((a,b)=>a[0]-b[0]);const m=Math.round(n*(k===2?1.25:2.05));return{n,k,P,s,E:C.slice(0,m).map(q=>[q[1],q[2]])}};
const random=(n,m,r)=>{const S=new Set();while(S.size<m){const a=Math.floor(r()*n),b=Math.floor(r()*n);if(a!==b)S.add(Math.min(a,b)*n+Math.max(a,b))}return[...S].map(q=>[q/n|0,q%n])};
// a small machine that computes OR with three tables: 0 T, 1 F, 2 spare; 3 4 5 inputs; the rest must be seated
const OR={E:[[0,1],[1,2],[0,2],[3,2],[4,2],[5,2],[3,6],[4,7],[6,7],[6,8],[7,8],[8,9],[5,10],[9,10],[9,11],[10,11],[11,1],[11,2]]};
OR.solve=inp=>{let best=null,bn=99;for(let q=0;q<729;q++){const c=[0,1,2,...inp.map(v=>v?0:1)];let z=q;for(let i=0;i<6;i++){c.push(z%3);z=z/3|0}const b=bad(OR.E,c);if(b.length<bn){bn=b.length;best=c}}return{c:best,bad:bn}};
// the walking game: move along an arrow to a place nobody has been; whoever cannot move loses
const lanes=(n,r)=>{const P=[];for(let i=0;i<n;i++){const a=2*Math.PI*i/n-Math.PI/2;const q=i%2?.72:1;P.push([Math.cos(a)*q,Math.sin(a)*q])}const A=Array.from({length:n},()=>[]);for(let i=0;i<n;i++){const c=[...Array(n).keys()].filter(j=>j!==i&&!A[j].includes(i)).sort((a,b)=>Math.hypot(P[a][0]-P[i][0],P[a][1]-P[i][1])+r()*.9-Math.hypot(P[b][0]-P[i][0],P[b][1]-P[i][1])-r()*.9);A[i]=c.slice(0,2+(r()<.5?1:0))}return{n,P,A}};
const wins=(A,at,seen)=>{let t=0,deep=0;const go=(v,d)=>{t++;deep=Math.max(deep,d);for(const j of A[v])if(!(seen>>j&1)){seen|=1<<j;const w=go(j,d+1);seen&=~(1<<j);if(!w)return true}return false};const w=go(at,1);return{w,t,deep}};
const det=M=>{const a=M.map(r=>r.map(Number)),n=a.length;let d=1;for(let i=0;i<n;i++){let p=i;for(let j=i+1;j<n;j++)if(Math.abs(a[j][i])>Math.abs(a[p][i]))p=j;if(Math.abs(a[p][i])<1e-9)return 0;if(p!==i){[a[p],a[i]]=[a[i],a[p]];d=-d}d*=a[i][i];for(let j=i+1;j<n;j++){const f=a[j][i]/a[i][i];if(f)for(let k=i;k<n;k++)a[j][k]-=f*a[i][k]}}return d};
const per=M=>{const n=M.length,s=new Float64Array(n);let tot=0,g=0;for(let k=1;k<Math.pow(2,n);k++){const b=31-Math.clz32(k&-k);g^=1<<b;const add=g>>b&1?1:-1;let p=1,c=0;for(let i=0;i<n;i++){s[i]+=add*M[i][b];p*=s[i]}for(let z=g;z;z&=z-1)c++;tot+=(n-c)%2?-p:p}return Math.round(tot)};
const perms=n=>{const o=[];const f=(a,l)=>{if(!l.length)return o.push(a);l.forEach((v,i)=>f([...a,v],l.filter((_,j)=>j!==i)))};f([],[...Array(n).keys()]);return o};
const sign=p=>{let s=1;for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)if(p[i]>p[j])s=-s;return s};
const isP=n=>{if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true};
const prime=(d,r)=>{const a=Math.pow(10,d-1);for(;;){const n=Math.floor(a+r()*9*a);if(isP(n))return n}};
const factor=n=>{let t=0;if(n%2===0)return[2,1];for(let i=3;i*i<=n;i+=2){t++;if(n%i===0)return[i,t]}return[n,t]};
return{rng,adj,bad,brute,smart,party,random,OR,lanes,wins,det,per,perms,sign,prime,factor}})();
if(typeof module!=='undefined')module.exports={PN};
