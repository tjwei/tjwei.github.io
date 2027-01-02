/* The visual novel: scene state, text box, portraits, assumption tracker, and the five "before / after" panels. */
function makeGame(ctx,Path2D_,ART,VILL,kit,scenesOf,SCRIPT,HOLD,opt={}){
const K=kit(ctx,Path2D_,ART),{R,B,J,Y,Y2,INK,GR,cl,out,io,back,mix,al,at,rise,P,I,U,on,talk,bub,who,head,cat,circ,ball,rr,ln,arrow,pth}=K,X=K.X,C=K.C;
const SC=.86,OX=(1920-1920*SC)/2,OY=-42,BOX={x:60,y:806,w:1800,h:244};
let sceneTitle='',sceneNote='';K.title=s=>{sceneTitle=s};K.note=s=>{sceneNote=s};
const drawn={};for(const s of scenesOf(K,VILL,ctx))drawn[s.id]=s.draw;

/* ---- the five assumptions: what was assumed, and what it turns into ---- */
const HYP=[['Hear everyone','Hear friends only'],['No false news','Rumor comes first'],['Listen to it all','Want it short'],['Open minds','First idea sticks'],['Clues are real','Clues can be fake']];
/* the longer wording of the same five, for the two big panels */
const HYP2=[['You can hear everyone','You only hear people near you'],['Nobody spreads false news','Someone runs in, shouting'],['Everyone wants the whole story','Some only want the conclusion'],['Ready to change their mind','The first idea is hard to change'],['Nobody makes up clues','A clue can be a fake']];
const KS=['a','f','c','e','b','d','pas','tel'];
const ring8=(cx,cy,r,near)=>{const q=i=>[cx+Math.cos(i*Math.PI/4-Math.PI/2)*r,cy+Math.sin(i*Math.PI/4-Math.PI/2)*r*.72];const sp=Math.floor(K.T/1.5)%8;
 for(let i=0;i<8;i++)for(let j=0;j<i;j++){const d=Math.min(i-j,8-i+j),ok=!near||d===1,h=ok&&(i===sp||j===sp);al(ok?1:.0,()=>ln(...q(i),...q(j),h?Y:'#CFC6B4',h?7:3))}
 for(let j=0;j<8;j++){if(j===sp)continue;const d=Math.min(Math.abs(j-sp),8-Math.abs(j-sp));if(near&&d!==1)continue;const a=q(sp),b=q(j),p=(K.T/1.5)%1;circ(mix(a[0],b[0],p),mix(a[1],b[1],p),10,Y)}
 for(let i=0;i<8;i++){const d=Math.min(Math.abs(i-sp),8-Math.abs(i-sp));al(near&&d>1?.35:1,()=>head(KS[i],...q(i),.72,i===sp?'happy':'neutral',{talk:i===sp}))}};
const PANEL=[
 [()=>ring8(0,30,230,false),()=>ring8(0,30,230,true)],
 [()=>{K.ground(0,215,560,40);[['a','red','Red!'],['c','blue','Blue!'],['f','red','Red!']].forEach(([k,b,s],i)=>{const x=-200+i*200;who(k,x,212,.95,{arm:'point',item:b,m:'happy'});bub(x,-40,s,{z:30,c:b==='red'?R:B,tc:b==='red'?R:B})})},
  ()=>{K.ground(0,215,560,40);who('b',-130,212,1.15,{arm:'point',item:'gong',m:'sure',talk:true});bub(-120,-80,'Blue box! Blue box!',{z:38,c:B,bg:'#E8F0FA',tc:B});al(.5+.5*Math.sin(K.T*4),()=>{for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(-20,40,70+i*40,-.5,.5);ctx.strokeStyle=B;ctx.lineWidth=6;ctx.stroke()}});who('c',190,212,.95,{m:'scared'});lab2('No ball in hand',-130,262,B)}],
 [()=>{K.ground(0,215,560,40);who('rec',-190,212,1,{arm:'hold',m:'happy',talk:true});bub(-100,-60,['I saw a red ball,','67% sure, and…'],{z:30,c:J,dx:60});['c','pas','d'].forEach((k,i)=>who(k,20+i*110,212,.85,{m:'happy',flip:true,item:k==='pas'?'':undefined}));lab2('Mm-hm, go on',140,262,J)},
  ()=>{K.ground(0,215,560,40);who('rec',-190,212,1,{arm:'hold',m:'worry'});who('c',10,212,.85,{m:'happy',flip:true});who('pas',130,212,.9,{m:'no',arm:'point'});who('e',245,212,.85,{m:'doubt'});bub(150,-20,'Get to the point!',{z:40,c:GR})}],
 [()=>{K.ground(0,215,420,40);const q=(K.T%3.6)/3.6,r=q>.45;who('pas',0,212,1.15,{m:r?'happy':'neutral',item:''});at(-170,40,1,()=>{rr(-52,-44,104,88,18,R);C('Red',0,15,42,'#FFF',900)});arrow(-105,40,-62,40,cl(q*4),R,7);at(20,-120,r?back((q-.45)*6):1,()=>{rr(-62,-50,124,100,20,r?R:B);C(r?'Red':'Blue',0,16,46,'#FFF',900)});lab2(r?'OK, I’ll change':'I guess blue',0,262,r?R:B)},
  ()=>{K.ground(0,215,420,40);const q=K.T%3.6;who('pas',0,212,1.15,{m:'no',arm:'hold',item:''});for(let i=0;i<3;i++)at(-190+i*14,-20+i*62,1,()=>{rr(-44,-28,88,56,14,R);C('Red',0,12,34,'#FFF',900)});const s=q<1.2?Math.sin(K.T*40)*4:0;at(20+s,-120,1,()=>{rr(-62,-50,124,100,20,B,'#1E4E86',8);C('Blue',0,16,46,'#FFF',900)});lab2('But I’ve always thought blue',20,262,B)}],
 [()=>{K.ground(0,215,420,40);who('f',-20,212,1.15,{arm:'point',item:'blue',m:'happy',talk:true});bub(-10,-90,'I saw a blue ball',{z:38,c:B,tc:B});tick(190,60)},
  ()=>{K.ground(0,215,420,40);who('b',-20,212,1.15,{arm:'point',item:'blue',m:'sure',talk:true});bub(-10,-90,'I saw a blue ball',{z:38,c:B,tc:B});at(150,20,1+.06*Math.sin(K.T*5),()=>{rr(-58,-36,116,66,12,INK);C('FAKE',0,11,36,'#FFF',900)},-.15)}]];
function lab2(s,x,y,c){C(s,x,y,32,c,800)}
function tick(x,y){circ(x,y,44,J);pth(`M${x-20} ${y}l14 16l26 -32`,null,'#FFF',10)}
HYP.forEach((h,i)=>{drawn['hyp'+(i+1)]=()=>{const q=P(2,.2,.6);
 const pan=(x,bg,bc,tag,tc,txt,f,a)=>at(x,495,1,()=>{rr(-400,-330,800,680,34,bg,bc,6);rr(-400,-330,800,92,34,tc);ctx.fillStyle=tc;ctx.fillRect(-400,-280,800,42);C(tag,0,-268,42,'#FFF',800);ctx.save();ctx.beginPath();ctx.rect(-396,-236,792,512);ctx.clip();f();ctx.restore();C(txt,0,322,44,tc,900)});
 const one=1-I(2,0,.7);al(out(K.t/.5),()=>at(mix(0,430,one),0,1,()=>al(1-.45*q,()=>pan(530,'#F1F7F0',J,`What we assumed: no. ${i+1}`,J,HYP2[i][0],PANEL[i][0],1))));
 if(q>0){al(q,()=>pan(1390+(1-q)*120,'#FDF1ED',R,'In real life',R,HYP2[i][1],PANEL[i][1]));arrow(945,495,975,495,q,INK,12);
  const s=K.L(2,.5,.25);if(s>0)at(530,470,mix(1.8,1,out(s)),()=>al(out(s),()=>{rr(-170,-66,340,120,18,null,R,10);C('GONE',0,24,86,R,900)}),-.16)}}});
/* chapter cards */
[['Question 1','Where do rumors come from?','a','#2F6FB5'],['Question 2','Does it help to say what we left out?','rec',J],['Question 3','Does it work in real life?','det',Y2]].forEach(([n,s,k,c],i)=>{drawn['ch'+(i+1)]=()=>{at(960,430,back(K.t/.5),()=>{rr(-150,-230,300,92,46,c);C(n,0,-166,48,'#FFF',900)});rise(out((K.t-.25)/.6),()=>C(s,960,440,Math.min(92,92*1640/K.M(s,92,900)),INK,900));K.ground(960,860,640,50);who(k,830,858,1.15,{m:'think',arm:'think',item:''});cat(1060,862,1.25,{flip:true})}});

/* ---- state ---- */
const V={B:{x:BOX.x,y:BOX.y},name:{M:'Marmalade',G:'Xiaoman'},auto:false,si:0,bi:-1,list:[],log:[],ended:false,ev:()=>{},K};
const CPS=48;
const fix=b=>Array.isArray(b)?{sp:b[0],tx:b[1],cue:b[2]??null,sfx:b[3]}:{q:b.q,a:b.a,d:b.d||0,cue:b.cue??null};
V.enter=(si,bi=0)=>{V.si=si;V.list=SCRIPT[si][2].map(fix);K.t=0;K.c=[];K.e=[];V.bi=-1;V.ended=false;V.ev('track',SCRIPT[si][1]);V.ev('scene',si);
 // stepping back replays the earlier steps far in the past, so that their drawing is finished
 if(bi>0){let t=0;for(let j=0;j<bi;j++){const b=V.list[j];if(b.q){const o=b.a[b.d];V.list.splice(j+1,0,...o[1].map(fix));b.done=true;bi=Math.min(bi,V.list.length-1)}if(b.cue!=null){K.c[b.cue]=t;K.e[b.cue]=t+.5}t+=14}K.t=t;V.bi=bi-1}
 V.step()};
V.step=()=>{V.bi++;if(V.bi>=V.list.length){if(V.si+1<SCRIPT.length)V.enter(V.si+1);else{V.bi=V.list.length-1;V.ended=true;V.ev('end')}return}
 const b=V.list[V.bi];V.bt=0;V.n=0;if(b.cue!=null){K.c[b.cue]=K.t;K.e[b.cue]=K.t+(b.tx?b.tx.length/CPS+.3:1)}if(b.sfx)V.ev('sfx',b.sfx);
 if(b.q)V.ev('ask',b);else V.log.push([speaker(b.sp).name,b.tx]);V.ev('beat',b)};
V.next=()=>{const b=V.list[V.bi];if(!b||V.ended)return;if(b.q&&!b.done)return;if(b.tx&&V.n<b.tx.length){V.n=b.tx.length;return}V.ev('sfx','click');V.step()};
V.back=()=>{if(V.bi>0)V.enter(V.si,V.bi-1);else if(V.si>0){V.enter(V.si-1);}};
V.choose=i=>{const b=V.list[V.bi];if(!b||!b.q||b.done)return;b.done=true;V.log.push(['You',b.a[i][0]]);V.list.splice(V.bi+1,0,...b.a[i][1].map(fix));V.ev('sfx','pick');V.step()};
V.tick=dt=>{K.t+=dt;K.T+=dt;V.bt+=dt;const b=V.list[V.bi];if(!b)return;if(b.tx){const o=Math.floor(V.n);V.n=Math.min(b.tx.length,V.n+dt*CPS);const n=Math.floor(V.n);if((n>>2)>(o>>2)&&/[\p{L}\d]/u.test(b.tx[n-1]))V.ev('blip',b.sp)}
 if(V.auto&&!V.ended){if(b.q){if(V.bt>4.2&&!b.done)V.choose(b.d)}else{const h=(HOLD[SCRIPT[V.si][0]]||{})[b.cue]||0;if(V.bt>Math.max(h,b.tx.length/CPS+.75+b.tx.length*.031))V.step()}}};
const speaker=sp=>{if(!sp)return{name:'',kind:null};if(V.name[sp])return{name:V.name[sp],kind:sp};const[k,n]=sp.split('/');return{name:n||k,kind:k}};V.speaker=speaker;
V.wrap=(s,w,z,b=500)=>{const f=w=>{const o=[''];for(const q of s.match(/[^ ]* *|[^]/g)){if(!q)continue;const c=o[o.length-1]+q;if(o[o.length-1]&&K.M(c.trimEnd(),z,b)>w)o.push(q);else o[o.length-1]=c}return o};let o=f(w);/* no single word on the last line, if the number of lines allows it */for(let k=.94;k>.6&&o.length>1&&o[o.length-1].length<16;k-=.06){const q=f(w*k);if(q.length>o.length)break;o=q}return o};

/* ---- picture ---- */
function paper(){const g=ctx.createLinearGradient(0,0,0,1080);g.addColorStop(0,'#FBF8EF');g.addColorStop(1,'#F2E8D3');ctx.fillStyle=g;ctx.fillRect(0,0,1920,1080);const d=Math.sin(K.T*.05)*30;
 ctx.save();ctx.translate(d,40);ctx.scale(1.06,1);ctx.translate(-40,0);pth('M-60 760Q160 600 330 690T700 610T1060 700T1420 600T1980 700V1100H-60Z','#EBE1CB');pth('M-60 820Q260 700 560 780T1180 730T1980 800V1100H-60Z','#E2D6BB');ctx.restore()}
const PART={box:1,hesitate:2,assume:3};
V.hyp=()=>{const id=SCRIPT[V.si][0],m={hyp1:1,village:1,rules:1,twoways:1,echo:1,hyp2:2,drop2:2,rumor:2,whyrumor:2,hyp3:3,drop3:3,types:3,mozi:3,half:3,both:3,whyhalf:3,hyp4:4,drop4:4,anchor:4,firstset:4,firstwords:4,pure:4,circle:4,hyp5:5,drop5:5,count:5,fake:5};return m[id]||0};
function tracker(){const k=V.hyp();if(!k)return;const id=SCRIPT[V.si][0],w=200;X('Assumed:',1920-40-5*w-118,60,24,GR,{b:700});HYP.forEach((h,i)=>{const x=1920-40-(5-i)*w,g=i<k-1,c=i===k-1,f=c&&(!/^hyp/.test(id)||on(2));rr(x+4,26,w-10,50,12,c?(f?'#FDE9E3':'#E3F1EE'):g?'#ECE4D2':'#F6F1E4',c?(f?R:J):null,4);const s=g||f?h[1]:h[0];C(s,x+w/2-1,58,Math.min(22,22*178/K.M(s,22,c?800:600)),g?'#8B8470':c?(f?R:J):'#6F7A74',c?800:600)})}
V.scene=()=>{const id=SCRIPT[V.si][0];sceneTitle='';sceneNote='';ctx.save();ctx.translate(OX,OY);ctx.scale(SC,SC);drawn[id]();ctx.restore();
 const s=sceneTitle;if(s&&!/^hyp/.test(id)){const t=s,z=V.hyp()?Math.min(34,34*600/K.M(t,34,800)):38,w=K.M(t,z,800)+70,p=out(K.t/.5);al(p,()=>{const y=18;ctx.save();ctx.translate((1-p)*-60,0);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(60+w,y);ctx.lineTo(60+w-24,y+33);ctx.lineTo(60+w,y+66);ctx.lineTo(0,y+66);ctx.closePath();ctx.fillStyle='#8A3B2B';ctx.fill();X(t,60,y+33+z*.36,z,'#FFF6E4',{b:800});ctx.restore()})}
 tracker();if(sceneNote)al(out((K.t-.8)/.8),()=>X(sceneNote,1856,794,Math.min(20,20*1230/K.M(sceneNote,20,400)),'#6F6958',{st:'rgba(247,240,225,.9)',sw:5,al:'r'}))};
const bust=(sp,x,left,act)=>{const s=speaker(sp),bob=act&&V.n<(V.list[V.bi].tx||'').length?Math.abs(Math.sin(K.T*10))*8:0;rr(x-131,BOX.y+14,262,BOX.h-28,18,left?'#EBD9B4':'#E6CFC0');ctx.save();ctx.beginPath();ctx.moveTo(x-131,700);ctx.lineTo(x+131,700);ctx.lineTo(x+131,BOX.y+BOX.h-32);ctx.arcTo(x+131,BOX.y+BOX.h-14,x+113,BOX.y+BOX.h-14,18);ctx.lineTo(x-113,BOX.y+BOX.h-14);ctx.arcTo(x-131,BOX.y+BOX.h-14,x-131,BOX.y+BOX.h-32,18);ctx.closePath();ctx.clip();al(1,()=>{if(s.kind==='M')cat(x,1044-bob,2.05,{flip:left});else{const k=s.kind==='G'?'kid':s.kind,m=act?(/!/.test(V.list[V.bi].tx)?'happy':/[?…]/.test(V.list[V.bi].tx)?'think':'neutral'):'neutral';who(k,x,1215-bob,1.28,{m:k==='b'||k==='a'&&/tiger!/.test(V.list[V.bi].tx||'')?'sure':m,talk:bob>0,item:'',flip:!left})}});ctx.restore();if(!act)rr(x-131,BOX.y+14,262,BOX.h-28,18,'rgba(34,29,38,.5)')};
V.box=()=>{const b=V.list[V.bi],sp=speaker(b.sp);rr(BOX.x,BOX.y,BOX.w,BOX.h,26,'rgba(34,29,38,.93)');rr(BOX.x+9,BOX.y+9,BOX.w-18,BOX.h-18,19,null,'rgba(217,180,110,.75)',2.5);
 const other=sp.kind&&sp.kind!=='M'&&sp.kind!=='G';bust(other?b.sp:'M',205,true,other||sp.kind==='M');bust('G',1715,false,sp.kind==='G');
 if(sp.name){const w=Math.max(150,K.M(sp.name,34,800)+56);rr(350,BOX.y-30,w,58,16,sp.kind==='M'?'#C8691C':sp.kind==='G'?'#B4472F':'#3F5F7A','#F0D9A6',3);C(sp.name,350+w/2,BOX.y+11,34,'#FFF',800)}
 if(b.q){V.wrap(b.q,1190,38,600).forEach((s,i)=>X(s,362,BOX.y+84+i*54,38,'#FBF3E2',{b:600}))}else{const L=V.wrap(b.tx,1190,38);let n=Math.floor(V.n);L.forEach((s,i)=>{X(s.slice(0,Math.max(0,n)),362,BOX.y+84+i*54,38,'#FBF3E2',{b:500});n-=s.length});if(V.n>=b.tx.length){const y=BOX.y+BOX.h-36+Math.sin(K.T*6)*5;pth('M0 0h26l-13 16z',null);ctx.beginPath();ctx.moveTo(1530,y);ctx.lineTo(1558,y);ctx.lineTo(1544,y+17);ctx.closePath();ctx.fillStyle='#E9BE6A';ctx.fill()}}};
V.choices=()=>{const b=V.list[V.bi];if(!b.q||b.done)return;al(.6*out(V.bt/.3),()=>{ctx.fillStyle='#221D26';ctx.fillRect(0,0,1920,BOX.y-4)});b.a.forEach((o,i)=>{const p=back((V.bt-.15-i*.12)/.4),h=i===b.d&&V.bt>3.1,y=400-(b.a.length-1)*65+i*130;at(960,y,p*(h?1.05:1),()=>{const w=Math.max(720,K.M(o[0],44,700)+120);rr(-w/2,-50,w,100,24,h?'#C8691C':'#FFFBEF','#8A3B2B',5);C(o[0],0,16,44,h?'#FFF':INK,700)})})};
/* full frame; ui=false leaves out the box for the small-screen layout */
V.draw=(ui=true,choices=true)=>{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;paper();V.scene();if(ui){V.box();if(choices)V.choices()}const f=V.bi===0||K.t<.5?1-K.t/.45:0;if(f>0){ctx.globalAlpha=Math.min(1,f);ctx.fillStyle='#F7F0E1';ctx.fillRect(0,0,1920,ui?BOX.y-34:1080);ctx.globalAlpha=1}};
V.titleScreen=(name=true)=>{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.save();ctx.translate(0,90);K.street();K.obj('stall',1400,850,1.15);ctx.restore();
 const t=K.T;tigerShade();cat(960,965,1.9,{});['a','c','f','d'].forEach((k,i)=>who(k,[300,520,1400,1640][i],975,1.2,{m:['worry','scared','shock','scared'][i],arm:i===3?'both':i===1?'point':'down',flip:i>1}));
 if(name){al(.9,()=>{const g=ctx.createLinearGradient(0,90,0,520);g.addColorStop(0,'rgba(255,251,239,0)');g.addColorStop(.25,'rgba(255,251,239,.95)');g.addColorStop(.75,'rgba(255,251,239,.95)');g.addColorStop(1,'rgba(255,251,239,0)');ctx.fillStyle=g;ctx.fillRect(0,90,1920,430)});C('A Society in One Ball',960,300,138,'#8A3B2B',900);C('How information and truth travel',960,394,50,INK,600)}};
function tigerShade(){al(.16+.05*Math.sin(K.T*1.4),()=>K.tiger(975,850,2.3,{sil:true}))}
V.scripts=SCRIPT;return V}
if(typeof module!=='undefined')module.exports={makeGame};
