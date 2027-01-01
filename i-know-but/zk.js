/* Real cryptography for the playground: SHA-256, sealed envelopes, and a zero-knowledge proof for Sudoku that fits in one letter.
   Protocol (after Gradwohl, Naor, Pinkas and Rothblum, 2007): each round the digits are renamed by a secret shuffle and every cell goes into an envelope.
   The question is one of 28: open one row, one column, one box (must show nine different names), or open the given cells (same digit, same name; different digit, different name).
   In a letter the questions come from hashing all the envelopes (Fiat and Shamir, 1986). */
const ZK=(()=>{
const k=new Uint32Array(64),H0=new Uint32Array(8);{let n=2,i=0;const fr=x=>(x-Math.floor(x))*4294967296|0;while(i<64){let p=true;for(let d=2;d*d<=n;d++)if(n%d===0){p=false;break}if(p){if(i<8)H0[i]=fr(Math.sqrt(n));k[i++]=fr(Math.cbrt(n))}n++}}
const w=new Uint32Array(64);function block(h,m,o){for(let i=0;i<16;i++)w[i]=m[o+4*i]<<24|m[o+4*i+1]<<16|m[o+4*i+2]<<8|m[o+4*i+3];for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2];w[i]=w[i-16]+w[i-7]+((a>>>7|a<<25)^(a>>>18|a<<14)^a>>>3)+((b>>>17|b<<15)^(b>>>19|b<<13)^b>>>10)}
 let[a,b,c,d,e,f,g,q]=h;for(let i=0;i<64;i++){const t=q+((e>>>6|e<<26)^(e>>>11|e<<21)^(e>>>25|e<<7))+(e&f^~e&g)+k[i]+w[i]|0,u=((a>>>2|a<<30)^(a>>>13|a<<19)^(a>>>22|a<<10))+(a&b^a&c^b&c)|0;q=g;g=f;f=e;e=d+t|0;d=c;c=b;b=a;a=t+u|0}h[0]+=a;h[1]+=b;h[2]+=c;h[3]+=d;h[4]+=e;h[5]+=f;h[6]+=g;h[7]+=q}
function sha(m){const h=new Uint32Array(H0),n=m.length,N=(n+72>>6)<<6,full=n>>6<<6;for(let o=0;o<full;o+=64)block(h,m,o);const t=new Uint8Array(N-full);t.set(m.subarray(full));t[n-full]=128;const v=new DataView(t.buffer);v.setUint32(t.length-8,Math.floor(n/536870912));v.setUint32(t.length-4,n*8>>>0);for(let o=0;o<t.length;o+=64)block(h,t,o);const r=new Uint8Array(32);for(let i=0;i<8;i++){r[4*i]=h[i]>>>24;r[4*i+1]=h[i]>>>16;r[4*i+2]=h[i]>>>8;r[4*i+3]=h[i]}return r}
const hex=(u,n=u.length)=>{let s='';for(let i=0;i<n;i++)s+=(u[i]<16?'0':'')+u[i].toString(16);return s},txt=s=>new TextEncoder().encode(s);
// secure randomness where there is any
const pool=new Uint8Array(65536);let pi=65536;const C=typeof crypto!=='undefined'&&crypto.getRandomValues?crypto:null;const bytes=n=>{if(pi+n>65536){if(C)C.getRandomValues(pool);else for(let i=0;i<65536;i++)pool[i]=Math.random()*256;pi=0}return pool.slice(pi,pi+=n)},below=n=>{let x;do{const b=bytes(4);x=(b[0]<<24|b[1]<<16|b[2]<<8|b[3])>>>0}while(x>=4294967296-4294967296%n);return x%n},perm=n=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=below(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const G=[];for(let r=0;r<9;r++)G.push([...Array(9).keys()].map(c=>r*9+c));for(let c=0;c<9;c++)G.push([...Array(9).keys()].map(r=>r*9+c));for(let b=0;b<9;b++)G.push([...Array(9).keys()].map(i=>(b/3|0)*27+b%3*3+(i/3|0)*9+i%3));
const buf=new Uint8Array(20);const seal=(t,c,v,n,o=0)=>{buf[0]=t>>8;buf[1]=t;buf[2]=c;buf[3]=v;for(let i=0;i<16;i++)buf[4+i]=n[o+i];return sha(buf)};
const group=(P,q)=>q<27?G[q]:[...P].map((v,i)=>v?i:-1).filter(i=>i>=0);
function ask(P,D,T){const m=new Uint8Array(81+32*T);m.set(P);for(let t=0;t<T;t++)m.set(D[t],81+32*t);const s=sha(m),q=[],x=new Uint8Array(34);x.set(s);for(let t=0;t<T;t++){x[32]=t>>8;x[33]=t;const h=sha(x);q.push(((h[0]<<24|h[1]<<16|h[2]<<8|h[3])>>>0)%28)}return{q,s}}
const sealAll=(sol,t)=>{const p=perm(9),n=bytes(81*16),e=new Uint8Array(81*32);for(let c=0;c<81;c++)e.set(seal(t,c,p[sol[c]-1]+1,n,c*16),c*32);return{p,n,e,d:sha(e)}};
/* one letter, T rounds. R = the rounds, q = the questions that the hash asked */
function write(P,sol,T){const R=[];for(let t=0;t<T;t++)R.push(sealAll(sol,t));const{q,s}=ask(P,R.map(r=>r.d),T);return{T,s,R:R.map((r,t)=>({e:r.e,o:group(P,q[t]).map(c=>[c,r.p[sol[c]-1]+1,r.n.slice(c*16,c*16+16)])}))}}
const good=(P,q,o)=>{const g=group(P,q);if(o.length!==g.length||o.some((x,i)=>x[0]!==g[i]||x[1]<1||x[1]>9))return false;if(q<27)return new Set(o.map(x=>x[1])).size===9;const a={},b={};for(const[c,v]of o){if(a[P[c]]===undefined&&b[v]===undefined){a[P[c]]=v;b[v]=P[c]}else if(a[P[c]]!==v||b[v]!==P[c])return false}return true};
function check(P,L){const{q}=ask(P,L.R.map(r=>sha(r.e)),L.T);for(let t=0;t<L.T;t++){const r=L.R[t];for(const[c,v,n]of r.o){const h=seal(t,c,v,n);for(let i=0;i<32;i++)if(h[i]!==r.e[c*32+i])return{ok:false,t,why:'envelope'}}if(!good(P,q[t],r.o))return{ok:false,t,why:'rule'}}return{ok:true}}
const size=L=>L.R.reduce((a,r)=>a+(81-r.o.length)*32+r.o.length*17,0);
/* a cheat who has a fine grid that ignores the given digits: every question is safe but the 28th. Returns true if the hash never asks it. */
function forge(P,grid,T){const R=[];for(let t=0;t<T;t++)R.push(sealAll(grid,t));const{q,s}=ask(P,R.map(r=>r.d),T);if(q.includes(27))return null;return{T,s,R:R.map((r,t)=>({e:r.e,o:G[q[t]].map(c=>[c,r.p[grid[c]-1]+1,r.n.slice(c*16,c*16+16)])}))}}
const tryForge=(P,g,T)=>!!forge(P,g,T);
function solve(P,lim=2){const g=Uint8Array.from(P),out=[],R=new Uint16Array(9),K=new Uint16Array(9),B=new Uint16Array(9),b=c=>(c/27|0)*3+(c%9/3|0);for(let c=0;c<81;c++)if(g[c]){const m=1<<g[c];R[c/9|0]|=m;K[c%9]|=m;B[b(c)]|=m}
 const go=()=>{let best=-1,bm=0,bn=10;for(let c=0;c<81;c++)if(!g[c]){const m=~(R[c/9|0]|K[c%9]|B[b(c)])&1022;let n=0;for(let x=m;x;x&=x-1)n++;if(n<bn){bn=n;best=c;bm=m;if(n<2)break}}if(best<0){out.push(Uint8Array.from(g));return}for(let v=1;v<10;v++)if(bm>>v&1){const m=1<<v;g[best]=v;R[best/9|0]|=m;K[best%9]|=m;B[b(best)]|=m;go();g[best]=0;R[best/9|0]&=~m;K[best%9]&=~m;B[b(best)]&=~m;if(out.length>=lim)return}};go();return out}
return{sha,hex,txt,bytes,below,perm,G,group,write,check,size,forge,ask,tryForge,solve,good,seal}})();
if(typeof module!=='undefined')module.exports={ZK};
