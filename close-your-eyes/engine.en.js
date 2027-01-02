/* Drawing kit: everything is a pure function of time, so the web page and the video renderer share it. */
function makeKit(ctx,Path2D_,ART){
const K={};const R='#D9412B',B='#2F6FB5',J='#0E7560',Y='#C98A1B',Y2='#8A5A0B',INK='#1B2433',GR='#5A6371',SK='#F6D2B3',BK='#3A2B2A',BG='#FCFCFA';
Object.assign(K,{R,B,J,Y,Y2,INK,GR,BG});
const FF='"Source Sans 3","Noto Sans TC","Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';
const cl=x=>x<0?0:x>1?1:x,out=x=>1-Math.pow(1-cl(x),3),io=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},back=x=>{x=cl(x);return x===0?0:1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2)},mix=(a,b,p)=>a+(b-a)*p;
Object.assign(K,{cl,out,io,back,mix});
K.t=0;K.c=[];K.e=[];K.D=1;K.T=0;
K.L=(i,o=0,d=.6)=>cl((K.t-(K.c[i]??1e9)-o)/d);
K.P=(i,o=0,d=.6)=>out(K.L(i,o,d));K.I=(i,o=0,d=.8)=>io(K.L(i,o,d));K.U=(i,o=0,d=.5)=>back(K.L(i,o,d));
K.on=i=>K.t>=(K.c[i]??1e9);K.talk=(...a)=>a.some(i=>K.t>=K.c[i]&&K.t<=K.e[i]-.15);
const al=(a,f)=>{a=cl(a);if(a<=0.002)return;ctx.save();ctx.globalAlpha*=a;f();ctx.restore()};
const at=(x,y,s,f,r=0)=>{ctx.save();ctx.translate(x,y);if(r)ctx.rotate(r);if(Array.isArray(s))ctx.scale(s[0],s[1]);else ctx.scale(s,s);f();ctx.restore()};
const rise=(p,f,dy=24)=>al(p,()=>at(0,(1-p)*dy,1,f));
Object.assign(K,{al,at,rise});
/* svg fragment -> display list */
const cache={};
function parse(s){if(cache[s])return cache[s];const root={k:[]},st=[root];const re=/<(\/?)([a-z]+)([^>]*?)(\/?)>/g;let m;
 while(m=re.exec(s)){if(m[1]){st.pop();continue}const a={};m[3].replace(/([a-z-]+)="([^"]*)"/g,(_,k,v)=>{a[k]=v});const n={g:m[2],a,k:[]};
  const f=k=>+(a[k]||0);
  if(n.g==='path')n.p=new Path2D_(a.d);else if(n.g==='circle'||n.g==='ellipse'){n.p=new Path2D_();n.p.ellipse(f('cx'),f('cy'),f('r')||f('rx'),f('r')||f('ry'),0,0,7)}
  else if(n.g==='rect'){n.p=new Path2D_();const x=f('x'),y=f('y'),w=f('width'),h=f('height'),r=f('rx');if(r)n.p.roundRect(x,y,w,h,r);else n.p.rect(x,y,w,h)}
  st[st.length-1].k.push(n);if(!m[4])st.push(n)}
 return cache[s]=root}
function dl(n){for(const q of n.k){const a=q.a;ctx.save();if(a.transform)a.transform.replace(/(\w+)\(([^)]*)\)/g,(_,o,v)=>{const z=v.split(/[ ,]+/).map(Number);o==='translate'?ctx.translate(z[0],z[1]||0):o==='scale'&&ctx.scale(z[0],z[1]??z[0])});
 const ga=ctx.globalAlpha*(a.opacity?+a.opacity:1);ctx.globalAlpha=ga;
 if(q.g==='g')dl(q);else{if(a.fill!=='none'){ctx.fillStyle=a.fill||'#000';ctx.globalAlpha=ga*(a['fill-opacity']?+a['fill-opacity']:1);ctx.fill(q.p)}
 if(a.stroke){ctx.globalAlpha=ga*(a['stroke-opacity']?+a['stroke-opacity']:1);ctx.strokeStyle=a.stroke;ctx.lineWidth=+(a['stroke-width']||1);ctx.lineCap=a['stroke-linecap']||'butt';ctx.lineJoin=a['stroke-linejoin']||'miter';ctx.stroke(q.p)}}
 ctx.restore()}}
const svg=s=>dl(parse(s));K.svg=svg;
const pth=(d,fill,stroke,w=1)=>{const p=cache['#'+d]||(cache['#'+d]=new Path2D_(d));if(fill){ctx.fillStyle=fill;ctx.fill(p)}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke(p)}};K.pth=pth;
const circ=(x,y,r,f,s,w=3)=>{ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,7);if(f){ctx.fillStyle=f;ctx.fill()}if(s){ctx.strokeStyle=s;ctx.lineWidth=w;ctx.stroke()}};K.circ=circ;
const ball=(x,y,r,c,a=1)=>al(a,()=>{circ(x,y,r,c);circ(x-r*.3,y-r*.35,r*.27,'rgba(255,255,255,.55)')});K.ball=ball;
const rr=(x,y,w,h,r,f,s,sw=4)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(r,Math.abs(w)/2,Math.abs(h)/2));if(f){ctx.fillStyle=f;ctx.fill()}if(s){ctx.strokeStyle=s;ctx.lineWidth=sw;ctx.stroke()}};K.rr=rr;
const ln=(x1,y1,x2,y2,c,w=3,dash)=>{ctx.save();if(dash)ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap=dash?'butt':'round';ctx.stroke();ctx.restore()};K.ln=ln;
const arrow=(x1,y1,x2,y2,p,c='#8A94A3',w=5)=>{if(p<=0)return;const x=mix(x1,x2,p),y=mix(y1,y2,p),a=Math.atan2(y2-y1,x2-x1);ln(x1,y1,x,y,c,w);for(const d of[-.5,.5])ln(x,y,x-18*Math.cos(a+d),y-18*Math.sin(a+d),c,w)};K.arrow=arrow;
const font=(s,b)=>{ctx.font=`${b} ${s}px ${FF}`};
/* text with *emphasis* in colour: pass array of [str,col] segments or a string */
function T(s,x,y,z=36,c=INK,o={}){const b=o.b||400;font(z,b);ctx.textBaseline='alphabetic';const seg=Array.isArray(s)?s:[[s,c]];let w=0;const ws=seg.map(q=>{font(z,q[2]||b);const v=ctx.measureText(q[0]).width;w+=v;return v});let X=o.al==='c'?x-w/2:o.al==='r'?x-w:x;ctx.textAlign='left';
 seg.forEach((q,i)=>{font(z,q[2]||b);if(o.st){ctx.strokeStyle=o.st;ctx.lineWidth=o.sw||8;ctx.lineJoin='round';ctx.strokeText(q[0],X,y)}ctx.fillStyle=q[1]||c;ctx.fillText(q[0],X,y);X+=ws[i]});return w}
K.X=T;K.C=(s,x,y,z,c,b=400,o={})=>T(s,x,y,z,c,{al:'c',b,...o});K.M=(s,z,b=400)=>{font(z,b);return ctx.measureText(s).width};
/* speech bubble; (x,y) is the tip */
K.bub=(x,y,lines,o={})=>{const p=o.p??1;if(p<=0)return;const z=o.z||34,c=o.c||'#8A94A3',L=[].concat(lines),b=o.b||700;const w=(o.w||Math.max(...L.map(s=>K.M(Array.isArray(s)?s.map(q=>q[0]).join(''):s,z,b)))+56),h=L.length*z*1.42+34,dx=o.dx||0,X=x-w/2+dx,Yy=y-30-h;
 at(x,y,p,()=>{ctx.translate(-x,-y);rr(X,Yy,w,h,20,o.bg||'#FFF',c,4);ctx.beginPath();ctx.moveTo(x-16,y-32);ctx.lineTo(x,y-4);ctx.lineTo(x+20,y-32);ctx.fillStyle=o.bg||'#FFF';ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=4;ctx.lineJoin='round';ctx.stroke();
 L.forEach((s,i)=>T(s,X+w/2,Yy+17+z*1.08+i*z*1.42,z,o.tc||INK,{al:'c',b}))});return{X,Y:Yy,w,h}};
/* people */
const LA={down:[-38,-154,-62,-124,-58,-92,-57,-74],hold:[-38,-154,-62,-120,-30,-108,-14,-106],up:[-38,-154,-70,-150,-80,-182,-84,-200]};
const RA={down:[38,-154,62,-124,58,-92,57,-74],hold:[38,-154,62,-120,34,-108,18,-106],point:[38,-154,66,-140,88,-146,106,-149],up:[38,-154,70,-150,80,-182,84,-200],think:[38,-154,74,-118,44,-150,30,-176]};
const lerp=(a,b,p)=>a.map((v,i)=>mix(v,b[i],p));
const EYE={red:'#D9412B',blue:'#2F7FC4',gray:'#B9BEC6'};const seed=k=>{let h=7;for(const q of k)h=h*31+q.charCodeAt(0);return h%97};
function face(k,m,o){const T_=K.T+seed(k)*.37+(o.ph||0),q=ART.moods[m];dl(parse(q[0]));const bl=(T_%3.7)<.13;if(bl&&m!=='happy')pth('M-20 -2h14M6 -2h14',null,BK,4);else svg(q[1]);if(o.eye){const c=EYE[o.eye];for(const x of[-14,14]){circ(x,-2,11.5,'#FFF',BK,2.4);if(!bl){circ(x,-2,7.6,c);circ(x,-2,3.2,BK);circ(x+2.4,-4.6,2,'#FFF')}else{circ(x,-2,11.5,SK);pth(`M${x-9} -2h18`,null,BK,4)}}}
 if(o.talk){const v=Math.abs(Math.sin(K.T*11+seed(k))*Math.sin(K.T*4.3+1));ctx.beginPath();ctx.ellipse(0,18,8,2+8*v,0,0,7);ctx.fillStyle='#8C2F2B';ctx.fill()}else svg(q[2]);
 if(m==='scared'||m==='worry')pth('M44 -20q7 12 0 16q-7 -4 0 -16z','#7FC4E8')}
K.head=(k,x,y,s,m='neutral',o={})=>at(x,y,s,()=>{svg(ART.cast[k].head);face(k,m,o)},o.r||0);
K.who=(k,x,y,s,o={})=>{const c=ART.cast[k],m=o.m||'neutral',T_=K.T+seed(k)*.37;const w=o.walk?Math.sin(K.T*11+seed(k)):0,bob=o.walk?Math.abs(w)*9:0,br=1+.007*Math.sin(T_*2.1);
 const P0=(a,M)=>typeof a==='string'?M[a]||M.down:lerp(M[a[0]]||M.down,M[a[1]]||M.down,cl(a[2]));
 const arm=o.arm||'down',both=arm==='both';let l=P0(both?'up':o.larm||(arm==='hold'?'hold':Array.isArray(arm)&&arm[1]==='hold'?['down','hold',arm[2]]:'down'),LA),r=P0(both?'up':arm,RA);
 if(o.wave||both){const d=Math.sin(K.T*9)*10;r=r.slice();l=l.slice();r[4]+=d*.5;r[6]+=d;if(both){l[4]-=d*.5;l[6]-=d}}
 if(o.walk){r=r.slice();l=l.slice();if(arm==='down'){r[6]+=w*12;r[4]+=w*8;l[6]+=w*12;l[4]+=w*8}}
 at(x,y,[o.flip?-s:s,s],()=>{ctx.fillStyle='rgba(27,36,51,.10)';ctx.beginPath();ctx.ellipse(0,-2,72,10,0,0,7);ctx.fill();
  const f=w*13;ctx.strokeStyle='#4A372E';ctx.lineWidth=12;ctx.lineCap='round';ctx.lineJoin='miter';ctx.beginPath();ctx.moveTo(-26+f,-16);ctx.lineTo(-26+f,-6-(w>0?w*8:0));ctx.lineTo(-36+f,-6-(w>0?w*8:0));ctx.moveTo(26-f,-16);ctx.lineTo(26-f,-6+(w<0?w*8:0));ctx.lineTo(36-f,-6+(w<0?w*8:0));ctx.stroke();
  ctx.translate(0,-bob);if(o.walk)ctx.rotate(.05);ctx.scale(1,br);
  pth('M-34 -172Q-56 -90 -62 -16Q0 -2 62 -16Q56 -90 34 -172Q0 -186 -34 -172Z',c.robe);al(.85,()=>pth('M-62 -16Q0 -2 62 -16L60 -30Q0 -16 -60 -30Z',c.trim));pth('M-20 -178L8 -128L-4 -104M20 -178L-6 -128',null,c.trim,10);al(.55,()=>pth('M-47 -104Q0 -92 47 -104L49 -88Q0 -76 -49 -88Z',BK));
  const sl=a=>{ctx.lineCap='round';for(const[q,z,g]of[[BK,34,.18],[c.robe,29,1]])al(g,()=>{ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.quadraticCurveTo(a[2],a[3],a[4],a[5]);ctx.strokeStyle=q;ctx.lineWidth=z;ctx.stroke()})};
  sl(l);circ(l[6],l[7],12,SK);const it=o.item===undefined?c.ex:o.item,ip=o.ip??1,I=()=>{if(ip<=0)return;if(it==='red'||it==='blue')ball(r[6],r[7]-20,22*ip,it==='red'?R:B);else if(ART.items[it])at(r[6],r[7],ip,()=>svg(ART.items[it]),it==='fan'?Math.sin(K.T*5)*.12:0)};
  sl(r);I();circ(r[6],r[7],12,SK);
  at(0,-218,1,()=>{svg(c.head);face(k,m,o)},(o.tilt||0)+.03*Math.sin(T_*1.3)+(o.talk?.035*Math.sin(K.T*6):0))})};
K.cat=(x,y,s,o={})=>at(x,y-(o.walk?Math.abs(Math.sin(K.T*9))*6:0),[o.flip?-s:s,s*(1+.01*Math.sin(K.T*3))],()=>svg(ART.cat));
K.tiger=(x,y,s,o={})=>al(o.a??1,()=>at(x,y,[o.flip?-s:s,s*(1+.01*Math.sin(K.T*2))],()=>svg(o.sil?ART.tigersil:ART.tiger)));
K.obj=(n,x,y,s)=>at(x,y,s,()=>svg(ART[n]));
K.ground=(x,y,w,h=44)=>{ctx.beginPath();ctx.ellipse(x,y,w/2,h/2,0,0,7);ctx.fillStyle='#EFE6D2';ctx.fill()};
K.street=(o={})=>{const g=ctx.createLinearGradient(0,0,0,820);g.addColorStop(0,o.sky||'#DCEEF2');g.addColorStop(1,'#FBF7EC');ctx.fillStyle=g;ctx.fillRect(-400,-100,2720,1400);
 for(const[i,x,y,s]of[[0,200,150,1],[1,900,110,.8],[2,1500,190,1.1]]){const X=((x+K.T*(7+i*2))%2700)-400;al(.85,()=>at(X,y,s,()=>{for(const[a,b,r]of[[-60,0,36],[-15,-22,48],[42,-6,40],[80,8,26]])circ(a,b,r,'#FFF');rr(-96,0,200,34,17,'#FFF')}))}
 for(const[x,f]of[[0,-1],[0,1],[3840,-1]])at(x,0,[f,1],()=>{pth('M0 720Q240 560 520 690T1040 660T1520 680T1920 620V860H0Z','#D3E3CF')});for(const[x,f]of[[0,-1],[0,1],[3840,-1]])at(x,0,[f,1],()=>pth('M0 770Q360 680 760 760T1480 740T1920 750V900H0Z','#C3D8BE'));
 K.obj('tree',-90,842,1.3);K.obj('tree',2030,842,1.15);if(!o.bare){K.obj('tree',90,842,1.25);K.obj('house',330,842,1.25);K.obj('house',640,836,.95);K.obj('tree',830,838,.9);K.obj('house',1690,842,1.3);K.obj('tree',1880,842,1.2)}
 ctx.fillStyle='#EFE6D2';ctx.fillRect(-400,830,2720,500);ctx.fillStyle='#E4D8BD';ctx.fillRect(-400,830,2720,8)};
/* the island: sea, sand, two palms and the boat. n = 0 day .. 1 night */
K.palm=(x,y,k)=>at(x,y,k,()=>{pth('M0 0Q-10 -120 26 -230',null,'#9A6B34',20);const w=Math.sin(K.T*.9+x)*.05;for(const a of[-2.7,-2.1,-1.4,-.7,-.1])at(26,-232,1,()=>pth('M0 0Q70 -46 150 14Q74 -8 0 0Z','#5FA36A','#4B8A57',2),a+w+.35);circ(20,-222,11,'#8A5A2B');circ(40,-218,11,'#8A5A2B')});
K.boat=(x,y,k,flip)=>at(x,y+Math.sin(K.T*1.6)*5,[flip?-k:k,k],()=>{ln(0,-20,0,-210,'#7A4A21',9);pth('M8 -200Q120 -150 104 -44H8Z','#FFF6E4','#D9C79E',3);pth('M-8 -186Q-76 -120 -66 -50H-8Z','#F3DDB2','#D9C79E',3);pth('M-150 -34H150Q120 34 60 36H-70Q-126 30 -150 -34Z','#A5673F','#7A4A21',5);ln(-138,-12,138,-12,'#7A4A21',4)});
K.island=(n=0,o={})=>{const M=(a,b)=>{const h=q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16)),A=h(a),B_=h(b);return`rgb(${A.map((v,i)=>Math.round(mix(v,B_[i],n))).join()})`};
 const g=ctx.createLinearGradient(0,-100,0,560);g.addColorStop(0,M('#BFE3F2','#1D2B4F'));g.addColorStop(1,M('#FBF3DF','#4A5688'));ctx.fillStyle=g;ctx.fillRect(-400,-100,2720,760);
 al(n,()=>{for(let i=0;i<40;i++){const X_=(i*397)%2500-300,Y_=(i*211)%480-60;circ(X_,Y_,2+(i%3),'rgba(255,246,214,'+(.5+.4*Math.sin(K.T*2+i))+')')}circ(1560,120,54,'#FFF1C4')});al(1-n,()=>circ(1560,130,62,'#FFE08A'));
 ctx.fillStyle=M('#7CC4D8','#2C4773');ctx.fillRect(-400,540,2720,400);for(let j=0;j<4;j++){ctx.beginPath();for(let x=-400;x<=2320;x+=40)ctx.lineTo(x,585+j*34+Math.sin(x*.012+K.T*(1.1+j*.2)+j)*6);ctx.strokeStyle=`rgba(255,255,255,${.5-.08*j})`;ctx.lineWidth=5;ctx.stroke()}
 if(o.boat!==false)K.boat(o.bx??1690,650,o.bs??.9);ctx.beginPath();ctx.moveTo(-400,760);for(let x=-400;x<=2320;x+=40)ctx.lineTo(x,712+Math.sin(x*.004)*14+Math.sin(K.T*.8+x*.01)*3);ctx.lineTo(2320,1400);ctx.lineTo(-400,1400);ctx.closePath();ctx.fillStyle=M('#F2E0B4','#7D7A86');ctx.fill();K.palm(20,770,1.25);if(!o.onepalm)K.palm(-110,800,1)};
K.box=(x,y,s,cols,open=1,o={})=>at(x,y,s,()=>{K.rr(-160,-190,320,190,8,'#D9AE6B','#9A6B34',5);for(const q of[-143,-95,-47])ln(-157,q,157,q,'#B98745',4);rr(-172,-216,344,34,6,o.lid||'#9A6B34');
 if(open>0){ctx.save();ctx.beginPath();ctx.ellipse(0,-94,132,62*open,0,0,7);ctx.fillStyle='#FFF8E8';ctx.fill();ctx.strokeStyle='#9A6B34';ctx.lineWidth=5;ctx.stroke();ctx.clip();cols.forEach((c,i)=>ball(-82+i*82,-94+Math.sin(K.T*2+i)*2,34,c));ctx.restore()}else K.C('?',0,-62,90,'#FFF3DC',900)});
/* chart */
K.axes=(x,y,w,h,o)=>{const lg=v=>o.log?Math.log(v):v,a=lg(o.x[0]),b=lg(o.x[1]);const X=v=>x+w*(lg(v)-a)/(b-a),Yy=v=>y+h-h*(v-o.y[0])/(o.y[1]-o.y[0]);const p=o.p??1;
 al(p,()=>{for(const v of o.yt){ln(x,Yy(v),x+w*p,Yy(v),'#E3E6EA',2);T(v+'%',x-16,Yy(v)+9,26,GR,{al:'r'})}for(const q of o.xt){const[v,l]=Array.isArray(q)?q:[q,o.xf?o.xf(q):''+q];T(l,X(v),y+h+40,26,GR,{al:'c'})}if(o.xl)T(o.xl,x+w/2,y+h+84,28,GR,{al:'c',b:700})});return{X,Y:Yy,x,y,w,h}};
K.line=(A,pts,c,p,o={})=>{if(p<=0)return;const q=pts.map(v=>[A.X(v[0]),A.Y(v[1])]),x1=q[0][0]+(q[q.length-1][0]-q[0][0])*p;ctx.beginPath();ctx.moveTo(...q[0]);let L=q[0];for(let i=1;i<q.length;i++){if(q[i][0]<=x1){ctx.lineTo(...q[i]);L=q[i]}else{const a=q[i-1],f=(x1-a[0])/(q[i][0]-a[0]);L=[x1,mix(a[1],q[i][1],f)];ctx.lineTo(...L);break}}
 ctx.strokeStyle=c;ctx.lineWidth=o.w||7;ctx.lineJoin='round';ctx.lineCap='round';if(o.dash){ctx.save();ctx.setLineDash(o.dash);ctx.stroke();ctx.restore()}else ctx.stroke();if(o.dots)for(const z of q)if(z[0]<=x1+1)circ(z[0],z[1],9,c,'#FFF',3);if(p<1)circ(L[0],L[1],13,c,'#FFF',4);return L};
/* network; F = list of state strings, f = float frame */
const SC={0:'#C5CBD3',1:R,2:B};
K.net=(P,E,F,f,x,y,w,h,o={})=>{const px=i=>x+P[i][0]*w,py=i=>y+P[i][1]*h,n=P.length,z=o.r||10,fi=Math.max(0,Math.min(F.length-1,Math.floor(f))),ep=o.ep??1;
 al(o.ea??1,()=>{ctx.strokeStyle=o.ec||'#C3C9D2';ctx.lineWidth=o.ew||2;ctx.beginPath();E.forEach((e,i)=>{const q=cl(ep*1.6-.6*(i/E.length));if(q<=0)return;const a=px(e[0]),b=py(e[0]);ctx.moveTo(a,b);ctx.lineTo(mix(a,px(e[1]),q),mix(b,py(e[1]),q))});ctx.stroke()});
 const S=F[fi];for(let i=0;i<n;i++){const q=o.np===undefined?1:back(cl(o.np*2-P[i][0]));if(q<=0)continue;let g=0;for(let k=0;k<4;k++){const j=fi-k;if(j>0&&F[j][i]!==F[j-1][i]){g=1-(f-j)/4;break}}circ(px(i),py(i),z*q*(1+.9*Math.max(0,g)),SC[S[i]],'#FFF',2.5)}};
K.pct=(s,c='1')=>{let a=0,n=0;for(const q of s){if(q!=='0')n++;if(q===c)a++}return n?Math.round(100*a/n):0};
/* framing */
K.title=(s,o={})=>{const p=out(K.t/.7);al(p,()=>{T(s,120-(1-p)*40,138,o.z||56,INK,{b:800,st:o.st?'rgba(255,255,255,.75)':null,sw:10})})};
K.note=s=>al(.9*out((K.t-1)/1),()=>T(s,120,944,24,'#7A8391'));
K.num=(s,l,x,y,c,p,z=92)=>rise(p,()=>{T(s,x,y,z,c,{b:900});[].concat(l).forEach((q,i)=>T(q,x,y+52+i*44,32,INK))});
K.list=(items,x,y,i0,z=38,gap=70)=>items.forEach((q,i)=>{const[s,cue,o]=q;rise(K.P(cue,o||0),()=>T(s,x,y+i*gap,z,INK))});
return K}
if(typeof module!=='undefined')module.exports={makeKit};
