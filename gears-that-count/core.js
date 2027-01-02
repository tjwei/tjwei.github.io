/* The mechanics, without any drawing. Digits are arrays, lowest place first.
   One turn is a phase f from 0 to 1. Every wheel position is a pure function of (digits before the turn, f). */
const MX=(()=>{
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const dig=(n,k)=>Array.from({length:k},(_,i)=>Math.floor(n/Math.pow(10,i))%10),num=a=>a.reduce((s,d,i)=>s+d*Math.pow(10,i),0);
// teeth first, carry later: A[i] teeth reach wheel i from w(i) on (ten teeth take dur); the carry out of wheel i-1 is done at c(i), within r
const pass=(R,A,{w,dur,c,r},f)=>{const pos=[],lever=[],end=[];let k=0;for(let i=0;i<R.length;i++){const add=Math.min(A[i],cl((f-w(i))/dur)*10),cy=k*cl((f-c(i))/r),p=R[i]+add+cy;pos.push(p);lever.push(p>=9.999&&f<(i+1<R.length?c(i+1)+r:1));const t=R[i]+A[i]+k;end.push(t%10);k=t>9?1:0}return{pos,lever,end,over:k}};
/* wheels in a row, one step a turn. mode gear: the carry happens in the same instant; wait: it is noted and done after */
const TW={w:()=>.05,dur:3,c:i=>.4+.12*(i-1),r:.1};
const chain=(st,S,f)=>{const A=st.R.map((_,i)=>i?0:1);if(S.how==='wait'){const q=pass(st.R,A,TW,f);q.force=(f>.05&&f<.35)||q.pos.some((p,i)=>i&&p!==Math.floor(p))?1:0;return q}const u=cl((f-.1)/.8),pos=[];let all=true,m=0;for(const d of st.R){pos.push(d+(all?u:0));if(all)m++;if(d!==9)all=false}return{pos,lever:pos.map(()=>false),end:dig(num(st.R)+1,st.R.length),force:u>0&&u<1?m:0}};
/* stepped drums side by side, with a carriage of wheels above that can be shifted by p */
const TD={w:()=>.04,dur:.46};
const teeth=(d,lift)=>lift?9-d:d;
const drums=(st,S,f)=>{const A=st.R.map((_,q)=>{const i=q-st.p;if(i<0)return 0;if(i<S.k)return teeth(S.d[i],S.lift)+(S.lift&&S.plus&&i===0?1:0);return S.lift&&S.plus?9:0});return pass(st.R,A,{...TD,c:q=>.53+.07*q,r:.05},f)};
/* difference engine: column j+1 is added into column j, one column after the other */
const diff=(st,S,f)=>{const n=st.C.length,out=st.C.map(c=>({pos:c.slice(),lever:c.map(()=>false),end:c.slice()}));let live=-1;for(let j=0;j<n-1;j++){const g=cl(f*(n-1)-j);out[j]=pass(st.C[j],st.C[j+1],{w:()=>.04,dur:.44,c:i=>.5+.09*i,r:.07},g);if(g>0&&g<1)live=j}return{cols:out,live}};
/* one drum in the middle, the places around it: 11 for the result, 6 for the turns */
const N=17,W0=i=>.01+i/N,TR={dur:.1,lag:.008,r:.03};
const curta=(st,S,f)=>{const A=st.R.map((_,q)=>{const i=q-st.p;if(i<0)return 0;const d=i<8?S.d[i]:0;return S.lift?9-d+(i===0?1:0):d});
 const res=pass(st.R,A,{w:q=>W0(Math.max(0,q-st.p)),dur:TR.dur,c:q=>W0(Math.max(0,q-st.p))+TR.dur+TR.lag,r:TR.r},f);
 const down=!!S.lift!==!!S.rev,B=st.N.map((_,q)=>{const i=q-st.p;return i<0?0:down?9:i===0?1:0});
 const cnt=pass(st.N,B,{w:q=>W0(11+Math.max(0,q-st.p)),dur:.012,c:q=>W0(11+Math.max(0,q-st.p))+.014,r:.015},f);return{res,cnt}};
return{cl,dig,num,pass,chain,drums,teeth,diff,curta,TD,TR,W0,N}})();
if(typeof module!=='undefined')module.exports={MX};
