/* The machines you can turn. Each: make(S) -> state, turn(state,S) -> state, draw(state,S,f,env), controls(S,set). Stage is 1000 x 760. */
function makeMachines(K,ctx){
const{rr,ln,circ,C,X,al,at,R,B,J,Y,Y2,INK,GR,cl,mix,arrow}=K,PI=Math.PI,E=.36,BR='#D9A441',BD='#8A5A0B',BL='#F2D28B',ST='#C9CED6',SD='#7C8693',RD='#D9412B',RB='#8E2418',BU='#2F6FB5';
const bg=()=>{const g=ctx.createLinearGradient(0,0,0,760);g.addColorStop(0,'#FBF6E9');g.addColorStop(1,'#F0E5CC');ctx.fillStyle=g;ctx.fillRect(0,0,1000,760)};
const poly=(p,f,s,w=2)=>{ctx.beginPath();p.forEach(q=>ctx.lineTo(...q));ctx.closePath();if(f){ctx.fillStyle=f;ctx.fill()}if(s){ctx.strokeStyle=s;ctx.lineWidth=w;ctx.lineJoin='round';ctx.stroke()}};
const ell=(x,y,r,f,s,w=3)=>{ctx.beginPath();ctx.ellipse(x,y,r,r*E,0,0,7);if(f){ctx.fillStyle=f;ctx.fill()}if(s){ctx.strokeStyle=s;ctx.lineWidth=w;ctx.stroke()}};
const shade=(x,r,a,b,c)=>{const g=ctx.createLinearGradient(x-r,0,x+r,0);g.addColorStop(0,c);g.addColorStop(.3,a);g.addColorStop(.62,b);g.addColorStop(1,c);return g};
// upright cylinder; y is the middle of its top face
const cyl=(x,y,r,h,c=[BL,BR,BD],top)=>{ctx.beginPath();ctx.ellipse(x,y+h,r,r*E,0,0,PI);ctx.lineTo(x-r,y);ctx.ellipse(x,y,r,r*E,0,PI,0,true);ctx.closePath();ctx.fillStyle=shade(x,r,...c);ctx.fill();ctx.strokeStyle=c[2];ctx.lineWidth=2;ctx.stroke();ell(x,y,r,top||c[0],c[2],2)};
// a tooth on an upright cylinder, angle a (0 right, 90 degrees towards the viewer)
const block=(x,y,r1,r2,a,wa,h0,h1,[c1,c2,c3])=>{const s=Math.sin(a);if(s<-.45)return;const q=(r,b,h)=>[x+r*Math.cos(b),y+h+r*E*Math.sin(b)],l=a-wa,m=a+wa;if(Math.cos(m)>0)poly([q(r1,m,h0),q(r2,m,h0),q(r2,m,h1),q(r1,m,h1)],c3,c3,1);if(Math.cos(l)<0)poly([q(r1,l,h0),q(r2,l,h0),q(r2,l,h1),q(r1,l,h1)],c3,c3,1);if(s>0)poly([q(r2,l,h0),q(r2,m,h0),q(r2,m,h1),q(r2,l,h1)],s>.5?c1:c2,c3,1.5);poly([q(r1,l,h0),q(r2,l,h0),q(r2,m,h0),q(r1,m,h0)],c1,c3,1.5)};
const gear3=(x,y,r,h,a0,c=[ST,'#AEB6C1',SD],n=10)=>{const T=Array.from({length:n},(_,i)=>a0+i*2*PI/n).map(a=>((a%(2*PI))+2*PI)%(2*PI)).sort((a,b)=>Math.sin(a)-Math.sin(b));T.filter(a=>Math.sin(a)<=0).forEach(a=>block(x,y,r*.7,r*1.12,a,.13,0,h,c));cyl(x,y,r*.82,h,[c[0],c[1],c[2]]);T.filter(a=>Math.sin(a)>0).forEach(a=>block(x,y,r*.75,r*1.12,a,.13,0,h,c))};
// number wheel seen from the side; the digit in front is the value
const dial=(x,y,r,h,pos,o={})=>{cyl(x,y,r,h,o.c||['#FFFDF5','#F3E8CF','#A08A5E']);for(let d=0;d<10;d++){let q=((d-pos)*.2*PI)%(2*PI);if(q>PI)q-=2*PI;if(q<-PI)q+=2*PI;const c=Math.cos(q);if(c<.12)continue;ctx.save();ctx.translate(x+r*.98*Math.sin(q),y+h*.5+r*E*c);ctx.scale(Math.max(.15,c),1);ctx.globalAlpha*=cl((c-.1)*1.6);C(d,0,h*.27,h*.78,Math.abs(q)<.32?(o.hot||INK):'#9A8F7A',900);ctx.restore()}ctx.beginPath();ctx.roundRect(x-r*.36,y+r*E-h*.02,r*.72,h*1.0,8);ctx.strokeStyle=o.hot||R;ctx.lineWidth=4;ctx.stroke()};
const wheel2=(x,y,r,a,n,c=[BL,BR,BD],hole=.16)=>{const p=[];for(let i=0;i<n;i++){const b=a+i*2*PI/n,w=PI/n;for(const[q,k]of[[-.55,1],[-.28,1.13],[.28,1.13],[.55,1]])p.push([x+r*k*Math.cos(b+q*w),y+r*k*Math.sin(b+q*w)])}poly(p,c[1],c[2],4);circ(x,y,r*.93,c[0],c[2],2);circ(x,y,r*hole,c[2])};
const flag=(x,y,t,p=1,c=RD)=>at(x,y,p,()=>{circ(0,0,27,c,'#FFF',4);C(t,0,12,32,'#FFF',900)});
const cap=(s,c=INK,y=56,z=40)=>C(s,500,y,z,c,900);
const readout=(a,x,y,z,o={})=>{const w=z*.78,n=a.length;for(let i=0;i<n;i++){const q=x+(n-1-i)*w;rr(q-w/2+2,y-z*.86,w-4,z*1.14,6,o.bg||'#2B2733');C(a[i],q,y,z,o.c||'#FFE7A3',800)}};
const shown=q=>q.pos.map(p=>Math.floor(p+1e-6)%10);
const M={};

/* ---- wheels in a row ---- */
M.chain={name:'輪子和進位',S:{k:3,how:'gear'},tip:'一圈走一格。換成「先記住」，再跟 99999 加一比比看。',make:S=>({R:MX.dig(S.v||0,S.k)}),turn:(s,S)=>({R:MX.chain(s,S,1).end}),val:s=>MX.num(s.R),
 controls:(S,ui)=>[ui.pick('進位的方法',[['gear','馬上推'],['wait','先記住，再一位一位推']],S.how,v=>ui.set({how:v})),S.k>1&&ui.btn('變成 '+'9'.repeat(S.k),()=>ui.state({R:Array(S.k).fill(9)})),ui.btn('歸零',()=>ui.state({R:Array(S.k).fill(0)}))],
 draw(s,S,f){bg();const k=S.k,q=MX.chain(s,S,f),r=k===1?215:k<4?124:78,D=2*r+r*.2,cy=k===1?400:330,x=i=>500+((k-1)/2-i)*D,ri=r*.5,dy=Math.sqrt((r+ri)**2-(D/2)**2);
  for(let i=0;i<k-1;i++){const mx=x(i)-D/2,a=q.pos[i+1];wheel2(mx,cy+dy,ri*.9,a*.4*PI+.3,5,['#E4E7EC',ST,SD])}
  for(let i=0;i<k;i++){const a=q.pos[i];if(k>1&&i<k-1){const ar=Math.atan2(dy,-D/2),fa=ar-(a-9.5)*.2*PI;ctx.save();ctx.translate(x(i),cy);ctx.rotate(fa);rr(r*.5,-r*.075,r*.68,r*.15,8,RD,RB,3);ctx.restore()}
   wheel2(x(i),cy,r*.9,-PI/2+PI/10-a*.2*PI,10);for(let d=0;d<10;d++){const b=(d-a)*.2*PI;ctx.save();ctx.translate(x(i),cy);ctx.rotate(b);C(d,0,-r*.58,r*.3,Math.abs(((b+PI)%(2*PI)+2*PI)%(2*PI)-PI)<.3?INK:'#A07C36',900);ctx.restore()}
   rr(x(i)-r*.17,cy-r*.9,r*.34,r*.42,8,null,R,Math.max(4,r*.04));if(k>1&&i<k-1){ctx.save();ctx.translate(x(i),cy);ctx.rotate(Math.atan2(dy,-D/2)-(a-9.5)*.2*PI);circ(r*.62,0,r*.06,RD);ctx.restore()}if(S.how==='wait'&&q.lever[i]&&i<k-1)flag(x(i)-D/2,cy+dy,'記')}
  const sh=shown(q);readout(sh,500-(k-1)*.5*.78*72,k===1?735:690,72);if(k>=4){X('手要出的力',90,600,30,GR,{b:800});for(let j=0;j<k;j++)rr(262+j*58,574,50,34,6,j<q.force?(q.force>2?RD:J):'#E0D5BB')}}};

/* ---- stepped drums ---- */
const drum=(x,y,g,r,S,i,f,lift)=>{const a0=.45,top=-g*.4,H=g*(S.red?11.4:9.9)+(S.plus&&i===0?g*1.3:0),T=MX.TD,ang=j=>a0+2*PI*(T.w()+(j-.5)*T.dur/10-f),L=[];y-=lift*1.5*g;
 const gold=[BL,BR,BD],red=['#F09A8A',RD,RB];if(S.red){for(let d=1;d<=9;d++)for(let j=1;j<=d;j++)L.push([ang(j),d*g-.3*g,d*g+.3*g,gold]);for(let d=0;d<9;d++)for(let j=1;j<=9-d;j++)L.push([ang(j),d*g+1.2*g,d*g+1.8*g,red]);if(S.plus&&i===0)L.push([ang(10),11.5*g,12.1*g,['#9CC4EA',BU,'#1B4674']])}else for(let j=1;j<=9;j++)L.push([ang(j),j*g-.42*g,9.5*g,gold]);
 L.sort((a,b)=>Math.sin(a[0])-Math.sin(b[0])||b[1]-a[1]);L.filter(b=>Math.sin(b[0])<=0).forEach(b=>block(x,y,r*.95,r*1.2,b[0],.1,b[1],b[2],b[3]));cyl(x,y+top,r,H-top,['#E9DFC6','#CDBE9B','#9A8A63']);L.filter(b=>Math.sin(b[0])>0).forEach(b=>block(x,y,r*.95,r*1.2,b[0],.1,b[1],b[2],b[3]))};
const crank=(x,y,L,a,lift=0)=>{const q=[x+L*Math.cos(a),y+L*E*Math.sin(a)];ln(x,y+70,x,y,SD,16);ln(x,y,...q,'#4A4550',18);ln(q[0],q[1],q[0],q[1]-46,'#2B2733',24);circ(x,y,13,'#4A4550')};
M.drums={name:'階梯鼓',S:{k:1,d:[7,0,0],lift:0,red:0,plus:0,n:0},tip:'改數字，小齒輪就會上下移，碰到的齒數跟著變。三個鼓的時候，可以把上面的滑架移一格。',make:S=>({R:MX.dig(S.v||0,S.k>1?5:1),p:0}),turn:(s,S)=>({...s,R:MX.drums(s,S,1).end}),val:s=>MX.num(s.R),
 controls:(S,ui,s)=>[ui.digits(S.k>1?'要加的數':'小齒輪的高度',S.d.slice(0,S.k),a=>ui.set({d:[...a,...S.d.slice(S.k)]})),S.red&&ui.pick('搖柄',[[0,'放下：加'],[1,'抬高：減']],S.lift,v=>ui.set({lift:+v})),S.k>1&&ui.btn('滑架 ←',()=>ui.state({...s,p:Math.max(0,s.p-1)}),s.p<1),S.k>1&&ui.btn('滑架 →',()=>ui.state({...s,p:Math.min(2,s.p+1)}),s.p>1),ui.btn('歸零',()=>ui.state({...s,R:s.R.map(()=>0)}))],
 tick(S,A,dt){const e=Math.min(1,dt*9);A.l=mix(A.l??S.lift,S.lift,e);A.h=S.d.map((d,i)=>mix(A.h?.[i]??d,d,e))},
 draw(s,S,f,A){bg();const q=MX.drums(s,S,f),one=S.k===1,g=one?28:25,r=one?112:54,SP=158,X0=one?560:660,y0=one?330:322,a0=.45,rg=r*.45,off=r*1.12+rg,gx=i=>X0-i*SP+off*Math.cos(a0),P=A.p=mix(A.p??s.p,s.p,.2),ld=A.l||0;
  const n=s.R.length;for(let i=0;i<S.k;i++){drum(X0-i*SP,y0,g,r,S,i,f,ld)}
  for(let i=0;i<S.k;i++){const x=gx(i),gy=y0+(A.h?.[i]??S.d[i])*g+off*E*Math.sin(a0),pos=q.pos[i+Math.round(s.p)]??0,base=s.R[i+s.p],turn=Math.min(pos-base,10);ln(x,218,x,y0+g*(one?11:13)+20,'#8C94A0',one?13:9);gear3(x,gy-g*.22,rg,g*.44,a0+PI+PI/10*0+turn*.2*PI,[ '#F4F6F9',ST,SD]);if(S.plus&&i===0)gear3(x,y0+10.3*g+off*E*Math.sin(a0)-.25*g,rg*.9,g*.4,a0+PI+turn*.2*PI,['#CFE1F4','#8DB6DF',BU])}
  const dx=one?0:P*SP,dr=one?84:66,dh=one?70:58;if(!one){rr(gx(n-1)+dx-82,112,(n-1)*SP+164,118,18,'rgba(92,84,104,.18)','#5C5468',4)}
  for(let j=0;j<n;j++){const x=one?gx(0):gx(j)+dx;if(x>-60&&x<1060)dial(x,one?116:132,dr,dh,q.pos[j],{hot:q.lever[j]?RD:undefined});if(!one&&q.lever[j]&&j+1<n)flag(x-SP/2,172,'記',.8)}
  if(one){crank(560,212-ld*40,150,2.7-f*2*PI);const t=MX.teeth(S.d[0],S.lift),m=Math.round(Math.min(t,MX.cl((f-.04)/.46)*10));X('小齒輪在第 '+S.d[0]+' 格',36,70,38,INK,{b:800});X('這一圈：碰到 '+m+' / '+t+' 根齒',36,122,34,S.lift?RD:Y2,{b:800});if(S.red){circ(50,690,14,BR,BD);X('加：'+S.d[0]+' 根',76,702,32,Y2,{b:800});circ(270,690,14,RD,RB);X('減：'+(9-S.d[0])+' 根',296,702,32,RD,{b:800})}}
  else{readout(shown(q),500-2*.78*56,82,56);for(let i=0;i<3;i++)C(MX.teeth(S.d[i],S.lift)+(S.lift&&S.plus&&i===0?'＋1':''),X0-i*SP,y0+g*(S.red?13.6:12),44,S.lift?RD:Y2,900);X(S.lift?'每一位走幾格':'要加的數',26,y0+g*(S.red?13.6:12)-4,28,GR,{b:700});if(S.lift&&S.plus&&!s.p)[3,4].forEach(j=>{const x=gx(j)+dx;if(x>20)C('＋9',x,262,34,RD,900)})}}};

/* ---- difference engine ---- */
const PRE={sq:['平方 x²',[0,1,2]],prime:['x² + x + 41',[41,2,2]],cube:['三次方 x³',[0,1,6,6]]};
M.diff={name:'差分機',S:{f:'sq'},tip:'每搖一圈，右邊就多印一個答案。機器從頭到尾只做加法。',make:S=>({C:PRE[S.f][1].map(v=>MX.dig(v,5)),out:[PRE[S.f][1][0]]}),turn:(s,S)=>{const C=MX.diff(s,S,1).cols.map(c=>c.end);return{C,out:[...s.out,MX.num(C[0])]}},val:s=>s.out.length-1,
 controls:(S,ui)=>[ui.pick('要算的式子',Object.entries(PRE).map(([k,v])=>[k,v[0]]),S.f,v=>ui.reset({f:v})),ui.btn('從頭開始',()=>ui.reset({}))],
 draw(s,S,f){bg();const q=MX.diff(s,S,f),n=s.C.length,DX=n>3?178:215,x0=(n>3?96:120),x=j=>x0+(n-1-j)*DX,NM=['答案','第一次差','第二次差','第三次差'],r=n>3?66:76;for(let j=n-1;j>=0;j--){const on=q.live===j,src=q.live===j-1&&q.live>=0;rr(x(j)-r-12,92,2*r+24,560,22,on?'#FBE3B5':src?'#E3F1EE':'rgba(255,255,255,.55)',on?Y:src?J:'#CDBE9B',4);ln(x(j),118,x(j),630,'#8C94A0',12);for(let i=4;i>=0;i--)dial(x(j),124+(4-i)*103,r,58,q.cols[j].pos[i],{hot:q.cols[j].lever[i]?RD:j?undefined:J});C(NM[j],x(j),702,34,j?INK:J,900)}
  if(q.live>=0){const a=x(q.live+1)+r+6,b=x(q.live)-r-6;arrow(a,380,b+6,380,1,J,12);C('加',(a+b)/2,350,36,J,900)}const pw=250,px=735;rr(px,40,pw,690,10,'#FFFDF3','#C9AE74',4);C(PRE[S.f][0],px+pw/2,92,34,Y2,900);ln(px+20,112,px+pw-20,112,'#C9AE74',3);const o=s.out.slice(-10),st=s.out.length-o.length;o.forEach((v,i)=>{X('x='+(st+i),px+22,164+i*58,28,GR,{b:700});K.X(String(v),px+pw-24,166+i*58,42,i===o.length-1?J:INK,{al:'r',b:900})})}};
// the table of squares and its differences, shown step by step
M.table={name:'',hide:1,still:1,S:{s:0},make:()=>({}),turn:s=>s,val:()=>0,controls:()=>[],draw(s,S,f,A,t){bg();cap('平方，和它們的差');const q=[0,1,4,9,16,25],x=i=>130+i*148;q.forEach((v,i)=>{C(i+'²',x(i),150,34,GR,700);rr(x(i)-54,175,108,90,16,'#FFFDF5','#C9AE74',4);C(v,x(i),240,58,INK,900)});const row=(a,y,c,b,l,t0)=>a.forEach((v,i)=>{const p=cl((t-t0-i*.25)/.3);al(p,()=>{const X0=x(i)+74*l;ln(X0-46,y-72,X0-10,y-42,'#C9AE74',4);ln(X0+46,y-72,X0+10,y-42,'#C9AE74',4);circ(X0,y,42,b,c,4);C(v,X0,y+19,50,c,900)})});if(S.s>0)row([1,3,5,7,9],360,Y2,'#FFF4D9',1,S.s===1?.2:-9);if(S.s>1)row([2,2,2,2],495,J,'#E3F1EE',2,S.s===2?.2:-9);if(S.s>2)al(cl(t/.5),()=>{arrow(880,495,880,300,cl(t/1.2),J,14);C('知道這幾個，就能一路加回去',500,650,46,J,900)})}};

/* ---- one drum in the middle ---- */
const A0=PI/2-5*2*PI/MX.N,DA=2*PI/MX.N,pa=i=>A0+i*DA,pt=(x,y,r,a)=>[x+r*Math.cos(a),y+r*Math.sin(a)];
const ringDigit=(x,y,r,a,p,w,o)=>{const[q,z]=pt(x,y,r,a);ctx.save();ctx.translate(q,z);ctx.rotate(a-PI/2);rr(-w*.5,-w*.58,w,w*1.16,w*.16,o.bg,o.bd,3);ctx.beginPath();ctx.rect(-w*.5,-w*.55,w,w*1.1);ctx.clip();const v=Math.floor(p+1e-6),u=p-v;C(v%10,-u*w,w*.33,w*.9,o.c,900);if(u>.01)C((v+1)%10,w-u*w,w*.33,w*.9,o.c,900);ctx.restore()};
M.round={name:'一個鼓，輪流用',S:{d:[9,9,9,9,9,9,9,9]},tip:'從上面往下看。慢慢搖，看鼓的齒一位一位掃過去，紅色的進位齒跟在後面。',make:S=>({R:MX.dig(S.v||0,11),N:MX.dig(0,6),p:0}),turn:(s,S)=>{const q=MX.curta(s,S,1);return{...s,R:q.res.end,N:q.cnt.end}},val:s=>MX.num(s.R),
 controls:(S,ui,s)=>[ui.digits('要加的數',S.d,d=>ui.set({d})),ui.btn('歸零',()=>ui.state({...s,R:s.R.map(()=>0),N:s.N.map(()=>0)}))],
 draw(s,S,f){bg();const q=MX.curta(s,S,f),cx0=606,cy=368,Rg=196;circ(cx0,cy,352,'#EFE3C6','#CDBE9B',4);circ(cx0,cy,236,'#F8F1DF','#DCCDA8',3);const sweep=A0+2*PI*(f-.01);const th=j=>sweep-2*PI*(j-.5)*MX.TR.dur/10,cr=sweep-2*PI*(MX.TR.dur+MX.TR.lag+MX.TR.r/2);
  for(let i=0;i<11;i++){const d=i<8?S.d[i]:0,[x,y]=pt(cx0,cy,Rg,pa(i)),act=f>MX.W0(i)&&f<MX.W0(i)+d/10*MX.TR.dur,p=q.res.pos[i];wheel2(x,y,25,p*.2*PI,10,act?['#BFE3D7',J,'#0A5646']:['#E4E7EC',ST,SD]);if(i<8){const[a,b]=pt(cx0,cy,325,pa(i));C(d,a,b+12,34,Y2,900)}if(q.res.lever[i]){const[a,b]=pt(cx0,cy,Rg,pa(i+1));circ(a,b,36,null,RD,7)}ringDigit(cx0,cy,272,pa(i),p,44,{bg:'#2B2733',bd:q.res.lever[i]?RD:'#2B2733',c:'#FFE7A3'})}
  for(let j=1;j<=9;j++){ctx.save();ctx.translate(cx0,cy);ctx.rotate(th(j));rr(112,-5,58,10,3,BR,BD,2);ctx.restore()}ctx.save();ctx.translate(cx0,cy);ctx.rotate(cr);rr(110,-9,64,18,5,RD,RB,3);ctx.restore();circ(cx0,cy,122,BL,BD,5);circ(cx0,cy,18,'#4A4550');ctx.save();ctx.translate(cx0,cy);ctx.rotate(sweep-.3);rr(0,-10,96,20,10,'#4A4550');circ(88,0,20,'#2B2733');ctx.restore();
  C('最外圈：',900,690,26,Y2,800);C('要加的數',900,726,28,Y2,800);C('進位齒',110,64,32,RD,900);rr(50,82,120,16,6,RD,RB,2);C('鼓的九根齒',140,136,32,Y2,900);for(let j=0;j<9;j++)rr(74+j*15,152,8,34,3,BR,BD,1.5);X('結果',24,668,28,GR,{b:800});readout(shown(q.res),40,728,46)}};

/* ---- the Curta ---- */
M.curta={name:'Curta',S:{d:[0,0,0,0,0,0,0,0],lift:0,rev:0},tip:'拖左邊的滑桿設定數字，再搖。移動滑架就是乘十，抬高搖柄就是減。',make:()=>({R:MX.dig(0,11),N:MX.dig(0,6),p:0}),turn:(s,S)=>{const q=MX.curta(s,S,1);return{...s,R:q.res.end,N:q.cnt.end}},val:s=>MX.num(s.R),
 controls:(S,ui,s)=>[ui.digits('滑桿',S.d,d=>ui.set({d})),ui.btn('滑架 ←',()=>ui.state({...s,p:s.p-1}),s.p<1),ui.btn('滑架 →',()=>ui.state({...s,p:s.p+1}),s.p>4),ui.pick('搖柄',[[0,'放下：加'],[1,'抬高：減']],S.lift,v=>ui.set({lift:+v})),ui.pick('圈數盤',[[0,'加就往上數'],[1,'減才往上數']],S.rev,v=>ui.set({rev:+v})),ui.btn('清除',()=>ui.state({R:s.R.map(()=>0),N:s.N.map(()=>0),p:s.p}))],
 tick(S,A,dt){const e=Math.min(1,dt*10);A.l=mix(A.l??S.lift,S.lift,e);A.h=S.d.map((d,i)=>mix(A.h?.[i]??d,d,e))},
 hit(x,y,S){if(x<62||x>398||y<268||y>600)return null;const i=7-Math.floor((x-62)/42),d=Math.max(0,Math.min(9,Math.round((y-300)/29)));if(i<0||i>7)return null;const a=S.d.slice();a[i]=d;return{d:a}},
 draw(s,S,f,A){bg();const q=MX.curta(s,S,f),P=A.p=mix(A.p??s.p,s.p,.18),l=(A.l||0)*20,bk=(x,y,w,h,r)=>{const g=ctx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#17151B');g.addColorStop(.25,'#55505E');g.addColorStop(.5,'#35313C');g.addColorStop(1,'#131116');rr(x,y,w,h,r,g,'#0E0D11',3)};
  const ca=A0+2*PI*f,hx=230+120*Math.cos(ca);ln(230,140,230,102-l,'#8C94A0',16);if(l>2){ln(214,126,246,126,RD,10)}bk(Math.min(230,hx)-14,90-l,Math.abs(hx-230)+28,24,12);bk(hx-13,34-l,26,64,12);
  bk(74,132,312,34,12);bk(44,162,372,66,14);for(let i=0;i<30;i++)ln(54+i*12.2,172,54+i*12.2,218,'#00000066',3);bk(56,226,348,400,14);bk(44,622,372,64,14);for(let i=0;i<30;i++)ln(54+i*12.2,632,54+i*12.2,676,'#00000066',3);C('CURTA',230,258,30,'#E9E4D6',800);
  for(let i=0;i<8;i++){const x=62+(7-i)*42+21;rr(x-5,290,10,290,5,'#0B0A0D','#6B6573',2);const y=300+(A.h?.[i]??S.d[i])*29;rr(x-17,y-12,34,24,8,'#D8D3C6','#6B6573',2);C(S.d[i],x,614,30,'#FFE7A3',900)}
  const X0=712,Y0=318,a=-P*DA;circ(X0,Y0,286,'#1C1A21','#0E0D11',5);for(let i=0;i<72;i++){const[u,v]=pt(X0,Y0,276,i*PI/36),[w,z]=pt(X0,Y0,286,i*PI/36);ln(u,v,w,z,'#6B6573',3)}circ(X0,Y0,262,'#2D2934');
  for(let j=0;j<11;j++)ringDigit(X0,Y0,222,pa(j)+a,q.res.pos[j],46,{bg:'#0B0A0D',bd:q.res.lever[j]?RD:'#6B6573',c:'#FFF'});for(let j=0;j<6;j++)ringDigit(X0,Y0,222,pa(11+j)+a,q.cnt.pos[j],46,{bg:'#F3EEDF',bd:'#A79C86',c:INK});circ(X0,Y0,176,'#3A3542','#17151B',4);{const[u,v]=pt(X0,Y0,160,A0);circ(u,v,10,RD)}
  ctx.save();ctx.translate(X0,Y0);ctx.rotate(ca-.2);rr(-20,-17,160,34,17,'#55505E','#0E0D11',3);circ(118,0,24,'#17151B','#8C94A0',3);ctx.restore();circ(X0,Y0,26,S.lift?RD:'#8C94A0','#0E0D11',4);
  X('結果',452,668,28,GR,{b:800});readout(shown(q.res),540,676,50);X('圈數',452,738,28,GR,{b:800});readout(shown(q.cnt),540,746,50,{bg:'#FFFDF5',c:INK});C('滑架第 '+(s.p+1)+' 格',870,742,28,Y2,800)}};
return M}
if(typeof module!=='undefined')module.exports={makeMachines};
