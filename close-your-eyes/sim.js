/* The werewolf village. The story and the playground run this same code.
   n people, w wolves. A night, then a day, and so on. 
   Wolves win when they are at least as many as the others; the village wins when no wolf is left.
   seer  : 0/1 a seer checks one person a night
   speak : when the seer speaks up: 1, 2, 3.. = on that day; 'found' = the first day a wolf has been found; 0 = never (only votes)
   fake  : a wolf claims to be the seer too, right after the seer speaks up
   guard : someone stands guard over the seer once known, but never two nights running
   vote  : 'lot' = with nothing to go on, the village draws lots; 'own' = everyone votes for the person they suspect most, wolves vote together;
          'share' = everyone puts the signs they saw on the table and the village follows the total; wolves lie and all point at one person
   check : 1 = the role of whoever leaves is shown; 0 = nobody finds out, so a false seer can stay trusted
   tell  : how much wolves give themselves away; each villager sees an independent, noisy sign of this size every day (noise = 1)
   follow: chance that a villager simply joins the largest pile of votes so far */
function rng(seed){let s=seed*7919+13;const f=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};for(let i=0;i<5;i++)f();return f}
function makeGameOf(o={}){
const p=Object.assign({n:12,w:3,seer:0,speak:'found',fake:0,guard:0,vote:'lot',tell:0,follow:0,check:1,seed:1},o),r=rng(p.seed),N=p.n,pick=a=>a[Math.floor(r()*a.length)];
const gauss=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.283185*r());
const order=[...Array(N).keys()];for(let i=N-1;i>0;i--){const j=Math.floor(r()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
const role=Array(N).fill('v');for(let i=0;i<p.w;i++)role[order[i]]='w';const S=p.seer?order[p.w]:-1,Gd=p.guard?order[p.w+1]:-1;if(S>=0)role[S]='s';if(Gd>=0)role[Gd]='g';
const A=Array(N).fill(true),sus=p.vote!=='lot'?Array.from({length:N},()=>new Float32Array(N)):null,chk={},good=new Set(),bad=new Set();
const V={p,role,alive:A,day:0,over:null,log:[],open:false,claim:null,chk,good,bad,S};let guarded=false;
const live=f=>order.filter(i=>A[i]&&f(i)).sort((a,b)=>a-b),W=i=>role[i]==='w';
const end=()=>{const w=live(W).length,v=live(i=>!W(i)).length;if(!w)V.over='v';else if(w>=v)V.over='w';return V.over};
V.night=()=>{V.day++;let t=V.open&&A[S]?S:-1;const safe=t>=0&&Gd>=0&&A[Gd]&&!guarded;if(t<0){const c=live(i=>!W(i)),k=c.filter(i=>good.has(i));t=pick(V.open&&k.length?k:c)}
 if(S>=0&&A[S]){const c=live(i=>i!==S&&!(i in chk));if(c.length){const q=pick(c);chk[q]=W(q);V.saw=q}}guarded=safe;const dead=safe&&t===S?-1:t;if(dead>=0)A[dead]=false;const e={k:'night',day:V.day,dead,tried:t};V.log.push(e);end();return e};
V.dayf=(force=-1)=>{const e={k:'day',day:V.day,out:-1,votes:null,why:''};
 if(S>=0&&A[S]&&!V.open){const f=live(i=>chk[i]);if(p.speak==='found'?f.length:p.speak>0&&V.day>=p.speak){V.open=true;e.spoke=true;if(p.fake){const w=live(W).filter(i=>!chk[i]);V.claim=w.length?pick(w):null;e.claim=V.claim}}}
 if(V.open&&V.claim===null)for(const i in chk)if(A[S]||+i in chk)(chk[i]?bad:good).add(+i);if(V.open&&V.claim===null)good.add(S);
 let t=-1;const known=live(i=>bad.has(i));
 if(V.claim!==null&&A[V.claim]){const sNo=!A[S];if(sNo&&!p.check){const c=live(i=>!W(i));t=pick(c);e.why='misled';V.misled=true}else if(sNo){t=V.claim;e.why='fake'}else{t=r()<.5?S:V.claim;e.why='two'}}
 else if(known.length){t=pick(known);e.why='known'}
 else{const c=live(i=>!good.has(i));if(p.vote==='lot'){t=pick(live(i=>!good.has(i)));e.why='lot'}
  else{const L=live(()=>true),cnt={},who={};for(const i of L)if(!W(i))for(const j of L)if(j!==i)sus[i][j]+=p.tell*(W(j)?1:0)+gauss();
   const ord=L.slice();for(let i=ord.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]]}const top=f=>{const c=Object.keys(cnt).map(Number).filter(f);let b=-1;for(const j of c)if(b<0||cnt[j]>cnt[b])b=j;return b};
   if(p.vote==='share'){const c=L.filter(j=>!good.has(j)),sum={};for(const j of c){sum[j]=0;for(const i of L)if(!W(i)&&i!==j)sum[j]+=sus[i][j]-(i===S?0:0)}const fr=c.filter(j=>!W(j));if(fr.length){const m=pick(fr);sum[m]+=L.filter(W).length*Math.sqrt(V.day)*1.5}let m=c[0];for(const j of c)if(sum[j]>sum[m])m=j;for(const i of L)who[i]=i===m?-1:m;e.sum=sum;t=m;e.votes=who;e.why='share'}
   else{for(const i of ord){let v=-1;if(W(i)){v=top(j=>!W(j)&&!good.has(j));if(v<0){const c=L.filter(j=>!W(j)&&!good.has(j));v=c.length?pick(c):pick(L.filter(j=>j!==i))}}
    else{const ld=top(j=>j!==i);if(ld>=0&&r()<p.follow)v=ld;else if(i===S&&L.some(j=>chk[j]))v=L.find(j=>chk[j]);else{let b=-1e9;for(const j of L)if(j!==i&&!good.has(j)&&!(i===S&&chk[j]===false)&&sus[i][j]>b){b=sus[i][j];v=j}}}cnt[v]=(cnt[v]||0)+1;who[i]=v}
   const mx=Math.max(...Object.values(cnt));t=pick(Object.keys(cnt).map(Number).filter(j=>cnt[j]===mx));e.votes=who;e.why='own'}}}
 if(force>=0){t=force;e.why='you';e.votes=null}
 A[t]=false;e.out=t;if(W(t))e.wolf=true;V.log.push(e);if(V.claim===t)V.claim=null,V.caught=true;end();return e};
V.run=()=>{while(!V.over){V.night();if(!V.over)V.dayf()}return V};return V}
/* exact chance that the village wins when the vote is a lot and there is no seer */
const exactMemo={};function exact(n,w){if(w<=0)return 1;if(w>=n-w)return 0;const k=n*1000+w;if(k in exactMemo)return exactMemo[k];const m=n-1;if(w>=m-w)return exactMemo[k]=0;return exactMemo[k]=w/m*exact(m-1,w-1)+(m-w)/m*exact(m-1,w)}
function rate(o,T=4000,s0=0){let c=0;for(let k=1;k<=T;k++)if(makeGameOf({...o,seed:s0+k}).run().over==='v')c++;return c/T}
if(typeof module!=='undefined')module.exports={makeGameOf,exact,rate};
