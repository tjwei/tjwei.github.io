/* The visual novel: scene state, text box, portraits, assumption tracker, and the five "before / after" panels. */
function makeGame(ctx,Path2D_,ART,VILL,kit,scenesOf,SCRIPT,HOLD,opt={}){
const K=kit(ctx,Path2D_,ART),{R,B,J,Y,Y2,INK,GR,cl,out,io,back,mix,al,at,rise,P,I,U,on,talk,bub,who,head,cat,circ,ball,rr,ln,arrow,pth}=K,X=K.X,C=K.C;
const SC=.86,OX=(1920-1920*SC)/2,OY=-42,BOX={x:60,y:806,w:1800,h:244};
let sceneTitle='',sceneNote='';K.title=s=>{sceneTitle=s};K.note=s=>{sceneNote=s};
const drawn={};for(const s of scenesOf(K,VILL,ctx))drawn[s.id]=s.draw;

/* chapter cards */
[['Chapter 1','Three tables','#B4472F'],['Chapter 2','What “fast” means','#2F6FB5'],['Chapter 3','It’s all the same problem','#3F7F5F'],['Chapter 4','Life goes on','#B8651B'],['Chapter 5','Higher floors','#6E5A94'],['Chapter 6','Why nobody can prove it','#8A3B2B'],['Chapter 7','Just one minus sign','#3F5F7A'],['Chapter 8','When the guess is wrong','#B4472F'],['Chapter 9','If there is a shortcut','#0E7560'],['Chapter 10','Five worlds','#7A5AA6'],['Chapter 11','Changing the locks','#8A3B2B'],['Chapter 12','Thirty guests','#C8691C']].forEach(([n,s,c],i)=>{drawn['ch'+(i+1)]=()=>{const Z=K.Z;at(960,400,back(K.t/.5),()=>{const w=K.M(n,56,900)+90;rr(-w/2,-230,w,92,46,c);C(n,0,-164,56,'#FFF',900)});rise(out((K.t-.25)/.6),()=>C(s,960,410,92,INK,900));K.ground(960,890,1000,50);who('kid',640,880,1.1,{item:'',m:i%3===1?'think':'happy'});cat(810,882,1.1,{flip:true});
 const P_=[()=>Z.table(1180,720,1.2,Z.V3[0]),()=>{circ(1180,730,110,'#FFF','#4A372E',10);const a=K.T*2;ln(1180,730,1180+70*Math.sin(a),730-70*Math.cos(a),R,10)},()=>{Z.board(1040,620,24,9,{v:[]});arrow(1280,730,1360,730,1,'#9AA4B2',10);Z.table(1500,700,.7,Z.V3[1])},()=>{for(let j=0;j<3;j++)rr(1040+j*110,660+(j%2)*40,96,120-(j%2)*40,10,'#D9AE6B','#9A6B34',5)},()=>{for(let j=0;j<4;j++)rr(1040+j*30,780-j*62,320-j*60,58,8,Z.V3[j],'#FFF',4)},()=>{for(let j=0;j<12;j++)rr(1040+(j%4)*84+(((j/4)|0)%2)*-30,640+((j/4)|0)*56,80,52,5,'#C98A6B','#8A3B2B',4)},()=>C('+  −',1190,770,130,c,900),()=>at(1190,740,1,()=>{C('?',0,40,200,c,900)},Math.sin(K.T*2)*.12),()=>{ln(1020,820,1380,640,'#9AA4B2',12);arrow(1020,820,1380,820,1,J,16)},()=>{for(let j=0;j<5;j++)circ(1040+j*90,730+(j%2)*40,46,[...Z.V3,'#8A6DB8'][j],'#FFF',5)},()=>Z.lock(1180,720,1.1,{open:.5+.5*Math.sin(K.T*2)}),()=>[0,1,2].forEach(j=>Z.table(1080+j*170,740,.5,Z.V3[j]))];P_[i]()}});
const RES={};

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
V.scene=()=>{const id=SCRIPT[V.si][0];sceneTitle='';sceneNote='';ctx.save();ctx.translate(OX,OY);ctx.scale(SC,SC);drawn[id]();ctx.restore();
 const s=sceneTitle;if(s){const t=s,z=38,w=K.M(t,z,800)+70,p=out(K.t/.5);al(p,()=>{const y=18;ctx.save();ctx.translate((1-p)*-60,0);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(60+w,y);ctx.lineTo(60+w-24,y+33);ctx.lineTo(60+w,y+66);ctx.lineTo(0,y+66);ctx.closePath();ctx.fillStyle='#8A3B2B';ctx.fill();X(t,60,y+33+z*.36,z,'#FFF6E4',{b:800});ctx.restore()})}
 if(sceneNote)al(out((K.t-.8)/.8),()=>X(sceneNote,1856,794,20,'#6F6958',{st:'rgba(247,240,225,.9)',sw:5,al:'r'}))};
const bust=(sp,x,left,act)=>{const s=speaker(sp),bob=act&&V.n<(V.list[V.bi].tx||'').length?Math.abs(Math.sin(K.T*10))*8:0;rr(x-131,BOX.y+14,262,BOX.h-28,18,left?'#EBD9B4':'#E6CFC0');ctx.save();ctx.beginPath();ctx.moveTo(x-131,700);ctx.lineTo(x+131,700);ctx.lineTo(x+131,BOX.y+BOX.h-32);ctx.arcTo(x+131,BOX.y+BOX.h-14,x+113,BOX.y+BOX.h-14,18);ctx.lineTo(x-113,BOX.y+BOX.h-14);ctx.arcTo(x-131,BOX.y+BOX.h-14,x-131,BOX.y+BOX.h-32,18);ctx.closePath();ctx.clip();al(1,()=>{if(s.kind==='M')cat(x,1044-bob,2.05,{flip:left});else if(RES[s.kind])K.Z.body(RES[s.kind],x,1180-bob,1.75,{m:'ok',talk:bob>0});else{const k=s.kind==='G'?'kid':s.kind,m=act?(/!/.test(V.list[V.bi].tx)?'happy':/[?…]/.test(V.list[V.bi].tx)?'think':'neutral'):'neutral';who(k,x,1215-bob,1.28,{m,talk:bob>0,item:'',flip:!left})}});ctx.restore();if(!act)rr(x-131,BOX.y+14,262,BOX.h-28,18,'rgba(34,29,38,.5)')};
V.box=()=>{const b=V.list[V.bi],sp=speaker(b.sp);rr(BOX.x,BOX.y,BOX.w,BOX.h,26,'rgba(34,29,38,.93)');rr(BOX.x+9,BOX.y+9,BOX.w-18,BOX.h-18,19,null,'rgba(217,180,110,.75)',2.5);
 const other=sp.kind&&sp.kind!=='M'&&sp.kind!=='G';bust(other?b.sp:'M',205,true,other||sp.kind==='M');bust('G',1715,false,sp.kind==='G');
 if(sp.name){const w=Math.max(150,K.M(sp.name,34,800)+56);rr(350,BOX.y-30,w,58,16,sp.kind==='M'?'#C8691C':sp.kind==='G'?'#B4472F':'#3F5F7A','#F0D9A6',3);C(sp.name,350+w/2,BOX.y+11,34,'#FFF',800)}
 if(b.q){V.wrap(b.q,1190,38,600).forEach((s,i)=>X(s,362,BOX.y+84+i*54,38,'#FBF3E2',{b:600}))}else{const L=V.wrap(b.tx,1190,38);let n=Math.floor(V.n);L.forEach((s,i)=>{X(s.slice(0,Math.max(0,n)),362,BOX.y+84+i*54,38,'#FBF3E2',{b:500});n-=s.length});if(V.n>=b.tx.length){const y=BOX.y+BOX.h-36+Math.sin(K.T*6)*5;pth('M0 0h26l-13 16z',null);ctx.beginPath();ctx.moveTo(1530,y);ctx.lineTo(1558,y);ctx.lineTo(1544,y+17);ctx.closePath();ctx.fillStyle='#E9BE6A';ctx.fill()}}};
V.choices=()=>{const b=V.list[V.bi];if(!b.q||b.done)return;al(.6*out(V.bt/.3),()=>{ctx.fillStyle='#221D26';ctx.fillRect(0,0,1920,BOX.y-4)});b.a.forEach((o,i)=>{const p=back((V.bt-.15-i*.12)/.4),h=i===b.d&&V.bt>3.1,y=400-(b.a.length-1)*65+i*130;at(960,y,p*(h?1.05:1),()=>{const w=Math.max(720,K.M(o[0],44,700)+120);rr(-w/2,-50,w,100,24,h?'#C8691C':'#FFFBEF','#8A3B2B',5);C(o[0],0,16,44,h?'#FFF':INK,700)})})};
/* full frame; ui=false leaves out the box for the small-screen layout */
V.draw=(ui=true,choices=true)=>{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;paper();V.scene();if(ui){V.box();if(choices)V.choices()}const f=V.bi===0||K.t<.5?1-K.t/.45:0;if(f>0){ctx.globalAlpha=Math.min(1,f);ctx.fillStyle='#F7F0E1';ctx.fillRect(0,0,1920,ui?BOX.y-34:1080);ctx.globalAlpha=1}};
V.titleScreen=(name=true)=>{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;K.cover();
 if(name){ctx.fillStyle='rgba(255,251,239,.94)';ctx.beginPath();ctx.roundRect(430,62,1060,528,40);ctx.fill();C('Quick to Check,',960,172,98,'#8A3B2B',900);C('Slow to Find',960,278,98,'#8A3B2B',900);C('P, NP, and the world we live in',960,366,46,INK,600)}
 who('kid',820,1075,1.25,{item:'',m:'think'});cat(1090,1072,1.5,{flip:true})};
V.scripts=SCRIPT;return V}
if(typeof module!=='undefined')module.exports={makeGame};
