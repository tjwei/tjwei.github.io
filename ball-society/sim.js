/* The two models of the story, for the playground. */
function rng(seed){let s=seed*7919+13;const f=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};for(let i=0;i<5;i++)f();return f}
/* The queue. box 1 = red, -1 = blue; q = share of balls in the box's own colour.
   talk: 'word' = everyone says the likelier box; 'prob' = says red or blue with the chance they give it; 'ball' = says what ball they saw.
   l is what the words so far are worth (log-odds of red), worked out by people who know how the others talk. */
function makeLine(o={}){const p=Object.assign({q:2/3,talk:'word',seed:1,box:0},o),r=rng(p.seed),g=Math.log(p.q/(1-p.q)),box=p.box||(r()<.5?1:-1),sg=x=>1/(1+Math.exp(-x)),st=x=>x>1e-9?1:x<-1e-9?0:.5;
 const V={p,box,l:0,log:[],g};V.draw=()=>r()<p.q?box:-box;V.belief=b=>sg(V.l+b*g);
 V.say=(b,force=0)=>{const x=V.l+b*g,c=x>1e-9?1:x<-1e-9?-1:r()<.5?1:-1;let w=force||c,d;
  if(p.talk==='ball')d=b*g;else{if(p.talk==='prob'&&!force)w=r()<sg(x)?1:-1;const f=p.talk==='prob'?sg:st,u=f(V.l+g),v=f(V.l-g),R=p.q*u+(1-p.q)*v,B=(1-p.q)*u+p.q*v;d=w>0?Math.log(R/B):Math.log((1-R)/(1-B));if(!isFinite(d)||Math.abs(d)>30)d=w*g /* nobody expected this answer: it can only come from a ball of that colour */}
  const e={b,w,c:force||c,pr:sg(x),l0:V.l,me:!!force};V.l+=d;V.log.push(e);return e};return V}
/* The village. ty: 0 detective, 1 mohist, 2 storyteller, 3 passer-by. s: what each says now (1 red, -1 blue, 0 nothing yet).
   Evidence is a list of names, so a ball heard twice counts once; a liar's false ball counts `times` times if nobody checks names. */
function makeVillage(P,E,o={}){const N=P.length,p=Object.assign({mo:0,tell:0,det:0,rumor:0,stick:0,liars:0,times:1,seed:1,balls:null,types:null},o),r=rng(p.seed),g=Math.log(2),sg=x=>1/(1+Math.exp(-Math.max(-50,Math.min(50,x)))),lo=q=>{q=Math.max(1e-12,Math.min(1-1e-12,q));return Math.log(q/(1-q))},H=(S,C)=>lo(((C+S)/2+1)/(C+2));
 const A=Array.from({length:N},()=>[]);for(const[a,b]of E){A[a].push(b);A[b].push(a)}const mixed=()=>{const a=[...Array(N).keys()];for(let i=N-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const b=new Int8Array(N),s=new Int8Array(N),ty=new Uint8Array(N).fill(3),liar=new Uint8Array(N);for(let i=0;i<N;i++)b[i]=p.balls?p.balls[i]:r()<2/3?1:-1;
 {const a=mixed();let k=0;const put=(n,t)=>{for(let j=0;j<n&&k<N;j++)ty[a[k++]]=t};put(Math.round(N*p.det),0);put(Math.round(N*p.mo),1);put(Math.round(N*p.tell),2)}if(p.types)for(const i in p.types)ty[i]=p.types[i];
 {const a=mixed();for(let j=0;j<Math.round(N*p.liars);j++){liar[a[j]]=1;b[a[j]]=-1;s[a[j]]=-1}}
 const K=Array.from({length:N},(_,i)=>{const e=new Uint8Array(N);e[i]=1;return e}),src=i=>ty[i]<=1,V={p,N,A,b,s,ty,liar,K,round:0,src};
 const learn=(i,from)=>{const o_=new Uint8Array(K[i]);for(const j of A[i])if(src(j)&&(!from||from[j]))for(let k=0;k<N;k++)if(K[j][k])o_[k]=1;return o_};
 V.ev=i=>{let v=0;for(let k=0;k<N;k++)if(K[i][k])v+=b[k]*(liar[k]?p.times:1);return v};
 const upd=(L,msg)=>{const out=[];for(const i of L){if(liar[i])continue;const t=ty[i],stk=p.stick*g*s[i];let x;if(t===0)x=V.ev(i)*g;else if(t===3){let S=msg+b[i],C=Math.abs(msg)+1;for(const j of A[i]){S+=s[j];C+=Math.abs(s[j])}x=H(S,C)+stk}
   else{let S=msg,C=Math.abs(msg);for(const j of A[i])if(!src(j)){S+=s[j];C+=Math.abs(s[j])}const LR=V.ev(i)*g;x=(C>0?lo(.7*sg(LR)+.3*sg(H(S,C))):LR)+stk}out.push([i,x>1e-6?1:x<-1e-6?-1:s[i]||(r()<.5?1:-1)])}for(const[i,v]of out)s[i]=v};
 const wave=Array.from({length:N},()=>Math.floor(r()*20)),done=new Uint8Array(N);V.wave=0;
 // one tick: first twenty waves in which people speak for the first time (with the rumour), then ordinary rounds
 V.step=()=>{if(V.wave<20){const L=[];for(let i=0;i<N;i++)if(wave[i]===V.wave)L.push(i);const nk=L.map(i=>learn(i,done));L.forEach((i,j)=>K[i]=nk[j]);upd(L,-p.rumor);for(const i of L)done[i]=1;V.wave++;return'wave'}
  const nk=[...Array(N).keys()].map(i=>learn(i));nk.forEach((e,i)=>K[i]=e);const q=Array.from({length:N},()=>Math.floor(r()*4));for(let t=0;t<4;t++)upd(q.map((v,i)=>v===t?i:-1).filter(i=>i>=0),0);V.round++;return'round'};
 V.run=(T=40)=>{while(V.wave<20)V.step();for(let t=0;t<T;t++)V.step();return V};
 V.acc=t=>{let a=0,n=0;for(let i=0;i<N;i++)if(!liar[i]&&(t===undefined||ty[i]===t)){n++;if(s[i]>0)a++}return n?a/n:null};return V}
if(typeof module!=='undefined')module.exports={makeLine,makeVillage,rng};
