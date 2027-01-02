/* Narration + drawing of every scene. Narration: {shown|spoken}; "@k " = spoken by character k. */
function makeScenes(K,V,ctx){
const{R,B,J,Y,Y2,INK,GR,BG,cl,out,io,back,mix,al,at,rise,P,L,I,U,on,talk,X,C,bub,who,head,cat,tiger,obj,ground,street,box,circ,ball,rr,ln,arrow,axes,line,net,pct,title,note,num,pth}=K;
/* the font size at which a text is at most w wide */
const fit=(s,z,w,b=800)=>Math.min(z,z*w/K.M(s,z,b));
const S=[],add=(id,part,ti,lines,draw)=>S.push({id,part,ti,lines,draw});const t=()=>K.t;
const fx=(x0,x1,i,o,d)=>mix(x0,x1,L(i,o,d)),mv=(i,o,d)=>L(i,o,d)>0&&L(i,o,d)<1;
const lab=(s,x,y,c=INK,z=32,b=700)=>C(s,x,y,z,c,b);
const P1='Where rumors come from',P2='Does saying it help?',P3='Does it work in real life?';
const tag=(s,x,y,c,p=1,z=34)=>al(p,()=>{const w=K.M(s,z,700)+44;rr(x-w/2,y-z*1.05,w,z*1.6,12,c);C(s,x,y+z*.1,z,'#FFF',700)});

add('cover','','',[],()=>{
 const z=mix(1.12,1,io(t()/6));at(960,540,z,()=>{ctx.translate(-960,-540);street();obj('stall',1420,850,1.15);
 const u=i=>[0,0,1.1,2.2][i];const ks=['a','c','b','d'],xs=[420,660,900,1140];
 const cx=mix(-80,230,io(t()/3.5));cat(cx,905,1,{walk:t()<3.5,flip:true});
 ks.forEach((k,i)=>{const q=i===0?1:P(1,u(i)*1+.1);al(q,()=>who(k,xs[i],900+(i%2)*14,1.12,{m:on(2)?(i?'scared':'worry'):i===3?'shock':['doubt','worry','scared','shock'][i],arm:on(2)?(i===3?'both':'point'):i<3?['down','point',P(1,u(i+1))]:'down',flip:false,talk:on(2)&&!on(3)||(i<3&&K.t>K.c[1]+u(i)&&K.t<K.c[1]+u(i)+1.1)}));
  const w=i===0?back((t()-2.2)/.5):U(1,u(i)+.5);if(w>0&&!on(3))at(xs[i],560,w,()=>{rr(-100,-120,200,150,24,'#FFFFFFEE','#9AA4B2',4);circ(-20,48,9,'#FFF','#9AA4B2',3);circ(-8,70,5,'#FFF','#9AA4B2',3);if(i<2)cat(0,18,.95,{});else tiger(0,22,.43,{sil:i===2})})});
 if(on(3)){const q=U(3,.2);at(cx,770,q,()=>{rr(-95,-64,190,82,20,'#FFF',Y,4);C('Meow?',0,-8,46,INK,800)})}});
 al(P(4,-.3,1),()=>{const q=ctx.createLinearGradient(0,170,0,620);q.addColorStop(0,'rgba(252,252,250,0)');q.addColorStop(.2,'rgba(252,252,250,.94)');q.addColorStop(.8,'rgba(252,252,250,.94)');q.addColorStop(1,'rgba(252,252,250,0)');ctx.fillStyle=q;ctx.fillRect(-300,170,2520,450)});rise(P(4,.1,.9),()=>{C('A Society in One Ball',960,420,132,INK,900);C('How information and truth travel',960,520,50,GR,500)})});

add('tiger','','',[],()=>{
 street({bare:1});obj('house',1560,842,1.9);title('Three people make a tiger',{st:1});
 const km=on(8)?'shock':on(5)?'doubt':on(2)?'no':'neutral';who('king',1470,900,1.45,{m:km,arm:on(8)?'both':'hold',flip:true,item:''});
 const S2=[['a',1,1060,0],['c',4,730,3],['b',7,400,6]];for(const[k,i,x,j]of S2){const q=L(j,j?0:3.6,1.7);if(q<=0&&!on(i))continue;const m=q<1;who(k,mix(-120,x,q),900,1.3,{walk:m,m:'scared',arm:m?'down':'point',talk:talk(i)});bub(x+10,560,['There’s a tiger','in the market!'],{p:U(i,-.1)*(on(9)?1:1),c:B,bg:'#E8F0FA',tc:B,z:33})}
 const s=on(8)?['Sold!',B]:on(5)?['Wavering',GR]:on(2)?['Nope',R]:null;if(s)at(1740,520,U(on(8)?8:on(5)?5:2,.1),()=>{const w=K.M(s[0],52,900)+60;rr(-w/2,-56,w,84,18,s[1]);C(s[0],0,6,52,'#FFF',900)})
 al(out((t()-1)/1),()=>X('From Strategies of the Warring States, “Book of Wei”',1800,944,22,'#7A8391',{al:'r'}))});

add('missing','','',[],()=>{
 title('The King of Wei heard “there’s a tiger” three times');ground(620,892,1060);['a','c','b'].forEach((k,i)=>{who(k,230+i*230,890,1.2,{m:on(5)?'worry':'scared',arm:'point',talk:K.t>K.c[1]+i*.55&&K.t<K.c[1]+i*.55+.5});bub(240+i*230,570,['There’s','a tiger!'],{p:U(1,i*.55),c:B,bg:'#E8F0FA',tc:B,z:34})});
 who('king',960,890,1.28,{m:on(2)?'think':'doubt',arm:on(2)?['hold','think',P(2)]:'hold',flip:true,item:''});
 [['Did you see it yourself,','or were you told?',3,400],['How sure are you?','',4,640]].forEach(([a,b,i,y],n)=>rise(P(i),()=>{rr(1180,y-90,620,b?190:150,22,'#FFF',Y,4);const q=Math.sin(K.T*2.5+n)*.06;at(1262,y+(b?28:4),1,()=>C('?',0,0,92,Y,900),q);X(a,1330,y+(b?-6:2),36,INK,{b:800});if(b)X(b,1330,y+50,36,INK,{b:800})}));
 rise(P(5),()=>X('Nobody asked, and nobody said.',1190,850,40,GR,{b:700}))});

add('tradeoff','','',[],()=>{
 title('When we pass things on, we leave things out');ground(300,560,380);al(P(5),()=>ground(300,905,380));
 who('a',260,556,.95,{m:'doubt',arm:'point',talk:talk(2)});const a=U(2,0,.6);
 const road=(y,i)=>al(P(i),()=>{ln(460,y,1780,y,'#D9CDAF',10);ln(460,y,1780,y,'#FFF',3,[20,20]);[700,960,1220,1480,1740].forEach((x,j)=>head(['c','e','d','pas','f'][j],x,y-46,.62,'neutral'))});
 if(a>0){const q=L(4,0,5),x=mix(820,960,q);bub(430,390,['“At the east gate I saw a yellow shadow, far off.','60% tiger, I’d say. But maybe just a big cat.”'],{p:a,c:J,dx:330,z:36});
  al(P(3)*(1-P(4,0,.4)),()=>{tag('Who saw it: known',590,470,J);tag('How sure they are: known',1030,470,J)})}
 road(540,4);al(P(4,.3),()=>{const x=mix(480,760,L(4,.3,16));rr(x-70,462,140,62,14,'#FFF',J,4);for(let i=0;i<3;i++)ln(x-50,478+i*15,x+50,478+i*15,J,4)});
 al(P(5),()=>who('b',260,900,.95,{m:'scared',arm:'point',talk:talk(6)}));bub(430,790,'“There’s a tiger!”',{p:U(6,-.1),c:B,bg:'#E8F0FA',tc:B,z:46,dx:110});
 road(884,7);if(on(7)){for(let j=0;j<3;j++){const q=L(7,.2+j*1.1,1.6);if(q>0&&q<1)al(1,()=>{const x=mix(600,1800,q);rr(x-62,800,124,58,14,B);C('TIGER',x,840,32,'#FFF',900)})}}
 al(P(8),()=>{for(const[s,x]of[['who saw it',960],['how sure',1340]]){const d=P(8,1,1.2);al(1-d*.75,()=>at(x,720+d*30,1,()=>{rr(-130,-46,260,70,14,'#FFF','#9AA4B2',3);C(s,0,4,36,GR,700);ln(-130+260*0,-10,-130+260*P(8,.6,.5),-10,R,5)},d*.08))}})});

add('relay','','',[],()=>{
 title('Every time it’s passed on, a little gets lost');ground(960,892,1700,56);const xs=[290,740,1190,1640],Ks=['a','c','f','d'],cu=[1,3,5,7],Tx=[['I saw a shadow, far off,','sixty percent tiger'],['I think…','there’s a tiger'],['There’s a tiger'],['Everyone says','there’s a tiger!']];
 xs.forEach((x,i)=>{const pv=i?P(cu[i]-1,.1,.5):out(t()/.5);al(.35+.65*pv,()=>who(Ks[i],x,890,1.3,{m:['doubt','worry','neutral','shock'][i],arm:i===3&&on(7)?'both':on(cu[i])&&i<3?'point':'down',talk:talk(cu[i])}));bub(x,545,Tx[i],{p:U(cu[i],-.1),c:i===0?J:i===3?B:'#8A94A3',tc:i>1?B:INK,bg:i===3?'#E8F0FA':'#FFF',z:36});if(i<3)arrow(x+150,700,xs[i+1]-120,700,P(cu[i+1]-1,0,.7))});
 [['far off',2,430],['shadow',2,552],['60%',2,640],['I think',4,960]].forEach(([s,i,x],n)=>{const q=L(i,.5+n*.15,1.3);if(q<=0)return;const y=mix(420,862,q*q);al(1-P(8,0,1)*.4,()=>at(x+n*12,y,1,()=>{const w=K.M(s,30,700)+28;rr(-w/2,-38,w,54,10,'#F1ECE0','#B9AE96',3);C(s,0,0,30,GR,700)},(n%2?1:-1)*q*(.3+n*.1)))});
 });

add('plan','','',[],()=>{
 title('Next: three questions, answered by simulation');[['Where do rumors come from?','Everyone is rational and nobody lies. Can three people still make a tiger?','#2F6FB5'],['Does it help to say what we left out?','Say what you saw, and how sure you are',J],['Does it work in real life?','Some won’t listen, some won’t budge, some lie',Y2]].forEach((q,i)=>rise(P(i+1),()=>{const y=300+i*200;at(190,y+20,back(L(i+1,0,.5)),()=>{circ(0,0,48,q[2]);C(''+(i+1),0,19,54,'#FFF',900)});X(q[0],280,y+12,48,INK,{b:800});X(q[1],280,y+70,fit(q[1],34,1180,400),GR)}));
 ground(1500,892,620,60);who('det',1390,890,1.45,{m:'think',arm:'hold'});who('rec',1620,890,1.45,{m:'happy',arm:'hold',talk:talk(0)});cat(1800,905,.7,{})});

add('box',P1,'',[],()=>{
 title('First, swap the market for a box');const sh=I(3,.3,1),o1=P(1)*(1-sh)+P(4),o2=P(2)*(1-sh)+P(4),sw=L(3,1,2.4),an=sw>0&&sw<1?Math.sin(sw*Math.PI*4):0,lift=-Math.abs(an)*60;
 const f=P(5,0,.8),x1=mix(580,960,0)+Math.abs(an)*380*(sw<.5?1:1),x2=1340-Math.abs(an)*380;
 al(1,()=>box(x1,680,1.5,[R,R,B],cl(o1)));al(1-.72*f,()=>box(x2,680+lift*0,1.5,[B,B,R],cl(o2)));
 al(P(4),()=>{lab('Red box: no tiger',580,770,R,42,800);al(1-.72*f,()=>lab('Blue box: tiger',1340,770,B,42,800))});al(P(1,1)*(1-sh),()=>lab('Two red, one blue',580,770,R,42,800));al(P(2,1)*(1-sh),()=>lab('Two blue, one red',1340,770,B,42,800));al(sh*(1-P(4,-.3,.3)),()=>lab('Same outside, fifty-fifty',960,790,GR,42,700));
 al(P(4,.3),()=>cat(300,690,1.15,{}));al(P(4,1.6)*(1-.72*f),()=>tiger(1690,690,.85));
 if(on(5))at(580,330,U(5,.1),()=>{rr(-110,-60,220,76,16,R);C('The truth',0,-10,38,'#FFF',800)});
 rise(P(6),()=>{ball(640,870,26,R);X('Red = right',685,884,42,R,{b:800});ball(1010,870,26,B);X('Blue = wrong',1055,884,42,B,{b:800})})});

add('draw',P1,'',[],()=>{
 title('Each person peeks at just one ball');ground(760,890,1240,54);box(330,880,1.35,[R,R,B],1);
 ['a','f','c'].forEach((k,i)=>{const q=i===0?L(0,.3,1.6):L(1,(i-1)*1.3,1.5),x=mix(560,700+i*230,0)+0,tx=1240-i*240;if(q<=0)return;const g=cl(q*2.4),h=cl(q*2.4-1);const X0=mix(1500,560,out(g)),xx=q<.42?X0:mix(560,tx,io(h/1.4));al(cl(q*6),()=>who(k,xx,886,1.25,{walk:q<1,flip:q<.42,arm:q>.4?'up':'down',item:i===2?'blue':'red',ip:back(cl((q-.4)*6)),m:i===2?(on(2)?'worry':'neutral'):'happy'}))});
 al(P(2)*(1-P(3)),()=>bub(770,500,['I didn’t see it wrong,','I was just unlucky'],{p:U(2),z:34,c:B}));
 al(P(3)*(1-P(4)),()=>{at(1580,520,1,()=>{rr(-210,-190,420,330,26,'#E9EDF2');tiger(20,90,.95,{sil:1,a:.55+.15*Math.sin(K.T*2)});C('Useful, but not always right',0,200,36,INK,700)})});
 num('67%',['Your own ball alone:','the chance of being right'],1440,470,INK,P(4),130);if(on(5)){['a','f','c'].forEach((k,i)=>bub(1240-i*240,500,i===2?'Blue box':'Red box',{p:U(5,1+i*.35),c:i===2?B:R,tc:i===2?B:R,z:34}))}});

add('assume0',P1,'',[],()=>{
 title('The people in this game are very rational');[['They don’t lie','What they guess is what they say'],['They do the math','Their own ball, plus what others say'],['They just want to be right','Always pick the more likely box']].forEach((q,i)=>rise(P(i+1),()=>{const y=310+i*175;rr(130,y-70,820,140,22,'#E3F1EE');const z=L(i+1,.2,.5);ctx.save();ctx.beginPath();ctx.rect(150,y-50,90*z,100);ctx.clip();pth(`M175 ${y}l22 24l40 -50`,null,J,12);ctx.restore();X(q[0],275,y-6,46,INK,{b:800});X(q[1],275,y+44,32,GR)}));
 ground(1400,892,800,60);['a','c','b'].forEach((k,i)=>who(k,1180+i*220,890,1.35,{m:on(4)?'sure':['happy','think','happy'][i],arm:on(2)&&i===1?'think':'hold'}));
 bub(1400,500,'Surely no tiger this time?',{p:U(4,.4),z:44,c:J})});

const line7=['a','f','c','e','b','d','pas'];
add('first2',P1,'',[],()=>{
 title('The first two people both happen to draw blue');ground(560,892,880,56);['a','f'].forEach((k,i)=>{who(k,360+i*420,890,1.5,{m:on(2+i*2)?'neutral':'think',arm:['down','point',P(0,1+i*.5)],item:'blue',ip:U(0,1+i*.5),talk:talk(2+i*2)});bub(370+i*420,500,'I guess blue',{p:U(2+i*2,-.1),c:B,bg:'#E8F0FA',tc:B,z:42});lab(`Person ${i+1}`,360+i*420,945-5,GR,28)});
 rise(P(1),()=>{X('Person 1',1160,330,40,INK,{b:800});X('Only their own ball',1160,385,34,GR);ball(1500,372,20,B)});rise(P(3),()=>{X('Person 2',1160,490,40,INK,{b:800});X('Own ball, plus one “blue”',1160,545,34,GR);ball(1600,532,20,B)});
 rise(P(5),()=>{for(let i=0;i<9;i++){rr(1160+i*66,650,54,54,12,i===8?B:'#E9EDF2');}X('1 game in 9',1160,770,38,B,{b:800})})});

add('third',P1,'',[],()=>{
 title('The third person draws red, but says blue');ground(360,892,520,56);who('c',340,890,1.6,{m:on(5)?'worry':on(1)?'think':'happy',arm:['down',on(6)?'point':'up',P(0,.3)],item:'red',ip:U(0,.5)*(1-.55*P(6,.5)),talk:talk(5)});
 const h=P(1,.4)*(1-P(5,-.3,.3));bub(360,455,['The two before me','both said blue…'],{p:h,z:34});bub(360,455,'I guess blue',{p:U(5,-.1),c:B,bg:'#E8F0FA',tc:B,z:46});
 const a=L(2,1.4,5),w=.5-.5*Math.cos(0);let tl=0;if(on(2)){const u=K.t-K.c[2];const le=out((u-.8)/.8),ri=out((u-2.8)/.8);tl=-.22*le+.15*ri;tl+=.03*Math.sin(u*5)*Math.max(0,1-Math.abs(u-3.9)/2)}
 al(P(2),()=>{const x=1220,y=430;ln(x,y,x,860,'#8A5A2B',16);ln(x-130,866,x+130,866,'#8A5A2B',16);const Lx=390,c_=Math.cos(tl),s_=Math.sin(tl);ln(x-Lx*c_,y-Lx*s_,x+Lx*c_,y+Lx*s_,'#8A5A2B',14);circ(x,y,16,'#C98A1B');
  const pan=(px,py,cs,n)=>{ln(px,py,px-90,py+170,'#8A5A2B',4);ln(px,py,px+90,py+170,'#8A5A2B',4);ctx.beginPath();ctx.ellipse(px,py+170,110,40,0,0,Math.PI);ctx.fillStyle='#E0B45C';ctx.fill();cs()};
  const u=K.t-K.c[2],lp=back((u-.6)/.5),rp=back((u-2.6)/.5);pan(x-Lx*c_,y-Lx*s_,()=>{const X0=x-Lx*c_,Y0=y-Lx*s_+136;if(lp>0){ball(X0-38,Y0,36*lp,B);ball(X0+38,Y0,36*lp,B);al(lp,()=>{lab('The first two “blue”',X0,Y0+125,B,36,800);C('2.5',X0,Y0+190,60,B,900)})}});pan(x+Lx*c_,y+Lx*s_,()=>{const X0=x+Lx*c_,Y0=y+Lx*s_+136;if(rp>0){ball(X0,Y0,36*rp,R);al(rp,()=>{lab('Her own red ball',X0,Y0+125,R,36,800);C('2',X0,Y0+190,60,R,900)})}})});
 note('Weight = what the odds get multiplied by. The second “blue” may just be following along, so it only counts 1.25 times: 2 × 1.25 = 2.5')});

add('cascade',P1,'',[],()=>{
 title('Everyone after that is in the same spot');ground(960,842,1760,56);const g=P(0,7)*(1-P(3,0,.4));line7.forEach((k,i)=>{const x=210+i*250,ap=i<4?1:P(3,(i-4)*.8);al((i<4?1:.3+.7*ap)*1,()=>who(k,x,840,1.15,{m:i===3&&!on(2)?'think':i>1?'worry':'neutral',arm:'point',item:i<2?'blue':'red'}));const p=i<3?out(t()/.5):i===3?U(2,1.2):U(3,(i-4)*.8+.3);al(i===2?1-.72*g:1,()=>bub(x,530,'Blue',{p,c:B,bg:'#E8F0FA',tc:B,z:38}));if(i===2&&g>0)al(g,()=>{ln(x-70,430,x+70,500,R,8);ln(x+70,430,x-70,500,R,8)});lab(`Person ${i+1}`,x,890,GR,28);if(on(4)&&i>1){const q=.5+.5*Math.sin(K.T*5);circ(x+122,645,36+q*6,null,R,5)}});
 if(on(1)&&!on(3))al(P(1),()=>{rr(85,396,510,122,20,null,Y,5);X('Only these two still count',100,380,30,Y2,{b:700})})});

add('worlds',P1,'',[],()=>{
 title('It’s no accident: two games in seven go wrong');for(let g=0;g<7;g++){const u=g<5?L(1,.6+g*.35,2.2):L(2,.1+(g-5)*.5,1.6),c=g<5?R:B,x=190+g*(g<5?132:132)+(g>4?50:0);for(let i=0;i<14;i++){const q=cl(u*14-i);if(q>0)circ(x,250+i*40,15*back(q),c)}}
 al(P(1,2.6),()=>lab('5 games: all right',454,858,R,40,800));al(P(2,1),()=>lab('2 games: all wrong',966,858,B,40,800));
 num((71.4*out(L(3,.3,1.4))).toFixed(1)+'%',['It stays stuck right here,','however many more people come'],1230,430,INK,P(3),130);rise(P(4),()=>{X('Guessing alone: 67%',1230,680,40,GR,{b:700})});note('Each column is one game, each dot one person; 5/7 is about 71.4%, calculated exactly')});

const sc=Array.from({length:100},(_,i)=>i<2?B:((i*37+11)%100)%3===0?B:R);
add('unused',P1,'',[],()=>{
 title('A hundred people’s clues, and only two get used');const f=P(2,.4,1);for(let i=0;i<100;i++){const a=i%20,b=Math.floor(i/20),q=cl((t()-.3-i*.022)/.7),y=mix(-60,270+b*92,q<1?q*q*(1+0):1);if(q<=0)continue;al(i<2?1:1-.78*f,()=>ball(178+a*82,y+(q===1?0:0),29,sc[i]))}
 if(on(2))for(let i=0;i<2;i++)circ(178+i*82,270,mix(70,39,U(2,.4)),null,INK,6);al(P(3),()=>lab('98 balls that nobody mentioned',960,760,GR,44,800));rise(P(4,1),()=>{rr(210,800,1500,112,24,'#E8F0FA');C([['Even rational people can make a tiger,',INK],['\x20if all they hear is conclusions',B]],960,870,41,INK,800)})});

add('hesitate',P2,'',[],()=>{
 title('The first way: sometimes say the less likely answer',{z:52});ground(330,892,480,56);who('c',320,890,1.55,{m:on(3)?'worry':'think',arm:'think',item:''});bub(340,470,'In my head: 70% blue',{p:U(1,1),z:38});
 for(let i=0;i<10;i++){const p=U(2,.5+i*.28),x=700+i*108;at(x+45,380,p,()=>{rr(-45,-45,90,90,16,i<7?B:R);C(i<7?'Blue':'Red',0,11,32,'#FFF',800)})}al(P(2,.5),()=>{al(1,()=>lab('7 times: say blue',1070,490,B,36,800));al(P(2,3),()=>lab('3 times: say red',1610,490,R,36,800))});
 rise(P(3),()=>{X('That’s a sacrifice',700,610,46,Y2,{b:800})});rise(P(4),()=>{const w=mix(67,56,I(4,.8,1));X('The first person’s chance of being right',700,690,34,GR);rr(700,715,900,48,12,'#E9EDF2');rr(700,715,9*w,48,12,Y);X(Math.round(w)+'%',1620,755,54,Y2,{b:900})});
 al(P(5),()=>['a','f','b','d','e','pas'].forEach((k,i)=>{head(k,760+i*170,870,.7,'neutral',{talk:K.t%2<1===i%2<1});ball(822+i*170,838,20,i===2||i===4?R:B)}))});

const PM=[[1,55.6],[3,56.5],[10,59.5],[20,63.1],[50,70.9],[100,78.8],[200,86.9],[1000,97.5]],GS=[[1,66.7],[3,70.4],[10,71.4],[20,71.4],[50,71.4],[100,71.4],[200,71.4],[1000,71.4]],EV=[[1,66.7],[3,74.1],[10,85.5],[20,93.5],[50,99.2],[100,99.97],[200,100],[1000,100]];
const LX={log:1,x:[1,1000],y:[50,100],yt:[50,60,70,80,90,100],xt:[1,3,10,20,50,100,200,1000],xl:'Position in the queue'};
add('works',P2,'',[],()=>{
 title('Give up a little, and in the long run it really works');const A=axes(210,210,960,590,{...LX,p:P(0)});line(A,GS,'#8A94A3',I(1,.3,3),{dots:1});line(A,PM,J,mix(0,.35,I(2,0,2))+.65*I(3,0,4),{dots:1});al(P(1,1),()=>X('always say the likelier one',A.X(1)+60,A.Y(73.3),30,GR,{b:700}));al(P(2,1),()=>X('say red or blue by the odds',A.X(4),A.Y(54),30,J,{b:700}));
 num('97.5%','Chance that person 1000 is right',1290,360,J,P(3,3),120);num('71.4%',['If everyone only cares about','being right, it stops here'],1290,560,GR,P(1,2),90);al(P(4),()=>['a','f','b','d','e'].forEach((k,i)=>{head(k,1330+i*110,800,.62,'happy');ball(1375+i*110,775,15,i%2?R:B)}));note('Vertical axis: chance of being right. Calculated exactly; the horizontal axis is logarithmic')});

add('slow',P2,'',[],()=>{
 title('But it takes a long, long time');const A=axes(210,210,960,590,{x:[1,130],y:[50,85],yt:[50,60,70,80],xt:[1,53,118],xl:'Position in the queue',p:P(0)});const pm=V.pm.map((v,i)=>[i+1,v]),gs=V.gs.map((v,i)=>[i+1,v]);
 const area=(a,b,c,p)=>{if(p<=0)return;const e=Math.round(mix(a,b,p));ctx.beginPath();for(let i=a;i<=e;i++)ctx.lineTo(A.X(i),A.Y(pm[i-1][1]));for(let i=e;i>=a;i--)ctx.lineTo(A.X(i),A.Y(gs[i-1][1]));ctx.closePath();ctx.fillStyle=c;ctx.fill()};area(1,53,'rgba(232,146,58,.45)',I(1,0,1.6));area(53,118,'rgba(62,154,132,.38)',I(2,1.4,2.2));
 line(A,gs,'#8A94A3',I(0,.4,1.6));line(A,pm,J,I(0,.4,1.8));al(P(1,1.4),()=>ln(A.X(53),A.Y(50),A.X(53),A.Y(71.4),INK,3,[8,8]));al(P(2,2.4),()=>ln(A.X(118),A.Y(50),A.X(118),A.Y(80.8),INK,3,[8,8]));al(P(1,1),()=>X('lost up front',A.X(6),A.Y(68.3),30,Y2,{b:800}));al(P(2,3),()=>X('won back later',A.X(82),A.Y(73),30,J,{b:800}));
 num('Person 53','From here on, it beats the old way',1290,330,Y2,P(1,1),110);num('Person 118','Only now are the losses made up',1290,530,Y2,P(2,1.6),110);al(P(3),()=>{head('a',1370,760,1,'worry');lab('Those who pay',1370,870,Y2,32);arrow(1460,760,1580,760,P(3,1));head('b',1680,760,1,'happy');lab('Those who gain',1680,870,J,32)});note('The first 130 people; gray: always say the likelier one, green: say red or blue by the odds')});

add('oneword',P2,'',[],()=>{
 title('Why so slow? One word, “blue”, doesn’t say how sure');[['c','A little suspicious',56,'doubt'],['f','Quite convinced',75,'neutral'],['a','Almost certain',99,'sure']].forEach(([k,s,v,m],i)=>{const y=330+i*210,q=P(2,i*1.3),u=I(2,i*1.3+.1,.8);al(out(t()/.6),()=>head(k,220,y,1.2,m,{talk:talk(4)}));al(q,()=>{X(s,330,y-24,40,INK,{b:800});rr(330,y+4,560,44,12,'#E3E6EA');rr(330,y+4,5.6*v*u,44,12,B);X(Math.round(v*u)+'%',910,y+42,44,B,{b:900})});al(P(3),()=>arrow(1060,y+10,1180,y+10,P(3,i*.2)));at(1290,y+10,U(4,-.1+i*.12),()=>{rr(-80,-60,160,120,24,'#E8F0FA',B,5);C('Blue',0,18,54,B,900)})});
 al(P(4,.6),()=>{pth('M1400 260q40 0 40 60v170q0 40 40 40q-40 0 -40 40v170q0 60 -40 60',null,'#8A94A3',5)});rise(P(5),()=>{head('pas',1650,500,1.3,'think');['Blue','Blue','Red','Blue','Red','Blue'].forEach((s,i)=>{const q=((K.T*.5+i/6)%1);al(Math.sin(q*Math.PI),()=>C(s,1500+q*130,380+i*48-q*(i-2)*30,27,s==='Blue'?B:R,800))});lab('But how sure?',1650,660,INK,38,800)});note('The bars show how strongly each one believes it’s the blue box')});

add('idea',P2,'',[],()=>{
 const g=P(1,0,.8);al(g*.5,()=>{const q=ctx.createRadialGradient(360,330,20,360,330,700);q.addColorStop(0,'#FFE9A8');q.addColorStop(1,'rgba(255,233,168,0)');ctx.fillStyle=q;ctx.fillRect(-300,0,2520,1000)});
 if(on(1))title('Who says you can only say “red” or “blue”?');ground(370,892,520,56);who('c',360,890,1.5,{m:on(4)?'happy':on(1)?'shock':'think',arm:on(4)?'up':on(1)?'down':'think',item:on(4)?'red':'',ip:U(4),talk:talk(4)});
 const u=U(1,0,.6);if(u>0)at(360,300,u*(1+.02*Math.sin(K.T*4)),()=>{for(let i=0;i<9;i++){const a=-Math.PI+i*Math.PI/8;ln(Math.cos(a)*100,Math.sin(a)*100-14,Math.cos(a)*(128+6*Math.sin(K.T*5+i)),Math.sin(a)*(128+6*Math.sin(K.T*5+i))-14,Y,8)}circ(0,-14,74,'#FFD95C','#E0A52E',6);rr(-28,56,56,16,5,'#8A94A3');rr(-22,76,44,14,5,'#8A94A3');pth('M-22 30l8 -40l14 18l14 -18l8 40',null,'#B8780F',5)});
 if(!on(1))[['Red',R,700],['Blue',B,1100]].forEach(([s,c,x])=>{at(x+100,480,out(t()/.4),()=>{rr(-110,-110,220,220,36,c);C(s,0,29,84,'#FFF',900)})});
 al(P(1,.4)*(1-P(4,-.4,.4)),()=>{[['Red',R,760],['Blue',B,960]].forEach(([s,c,x])=>{rr(x,300,160,160,28,c);C(s,x+80,401,62,'#FFF',900)});al(P(2,1.5),()=>{ctx.save();ctx.setLineDash([14,12]);rr(1160,300,560,160,28,null,J,5);ctx.restore();C('One more sentence?',1440,396,50,J,800)})});
 if(on(4)){const u=K.t-K.c[4];const p=back(u/.5);at(560,700,p,()=>{ctx.translate(-560,-700);rr(640,230,1160,300,30,'#FFF',J,5);pth('M650 400L560 470L650 450','#FFF',J,5);ctx.fillStyle='#FFF';ctx.fillRect(643,392,14,66);al(1,()=>X([['I guess\x20',INK],['blue',B],[', ',INK]],700,310,46,INK,{b:800}));al(out((u-.8)/.5),()=>X([['but I’m only\x20',INK],['56%',Y2],['\x20sure.',INK]],700+K.M('I guess blue, ',46,800),310,46,INK,{b:800}));al(out((u-1.6)/.5),()=>X('The two people before me both said blue,',700,395,46,INK,{b:800}));al(out((u-2.8)/.5),()=>X([['but the ball I saw myself was\x20',INK],['red',R],['.',INK]],700,480,46,INK,{b:800}))})}
 [['Which one',B,0],['How sure',Y2,1.3],['What I saw',R,2.4]].forEach(([s,c,o],i)=>{const p=U(5,o);at(860+i*340,640,p,()=>{rr(-150,-52,300,104,24,c);C(s,0,15,44,'#FFF',800)})});rise(P(6),()=>C('No pretending to be sure, no wrong guesses on purpose',1200,800,46,J,800))});

add('sayball',P2,'',[],()=>{
 title('The second way: everyone says what they saw');ground(960,752,1760,50);const q=[[2,0],[2,1],[3,0],[4,0],[5,0],[6,0],[6,.7]];let r=0,b=0;line7.forEach((k,i)=>{const x=210+i*250,red=i>1,p=U(...q[i]);who(k,x,750,1.05,{m:on(5)&&i>1?'happy':'neutral',arm:['down','point',out(t()/.8)],item:red?'red':'blue',talk:p>0&&K.L(q[i][0],q[i][1],.9)<1});bub(x,462,['I saw a',red?'red ball':'blue ball'],{p,c:red?R:B,bg:red?'#FDEDEA':'#E8F0FA',tc:red?R:B,z:34});if(p>0.5){red?r++:b++}});
 al(P(1),()=>{X('Public clues',210,856,36,INK,{b:800});for(let i=0;i<b;i++)ball(480+i*64,845,26,B);for(let i=0;i<r;i++)ball(700+i*64,845,26,R);if(r+b){const s=r>b?['Everyone guesses red',R]:r<b?['Everyone guesses blue',B]:['A tie',GR];tag(s[0],1380,858,s[1],1,44)}})});

add('evidence',P2,'',[],()=>{
 title('More accurate, and nobody has to make a sacrifice');const A=axes(210,210,960,590,{...LX,p:1});line(A,GS,'#8A94A3',1,{dots:1});line(A,PM,J,1,{dots:1});line(A,EV,R,I(0,.6,3.5),{dots:1,w:9});X('say red or blue by the odds',A.X(36),A.Y(61),30,J,{b:700});X('only the guess',A.X(200),A.Y(68),30,GR,{b:700});al(P(0,1.5),()=>X('say the ball you saw',A.X(1.3),A.Y(94),32,R,{b:800}));
 if(on(3)){const q=.5+.5*Math.sin(K.T*5);circ(A.X(1),A.Y(66.7),22+q*6,null,INK,5)}num('99.97%','Chance that person 100 is right',1290,350,R,P(1,2.5),112);rise(P(3),()=>{X('Person 1 loses nothing',1290,520,42,INK,{b:800});X('Still 67%; the first way gave 56%',1290,572,32,GR)});rise(P(5),()=>{rr(1275,650,530,170,24,'#E3F1EE');X('Good for you,',1310,722,40,J,{b:800});X('and good for everyone.',1310,784,40,J,{b:800})});note('Vertical axis: chance of being right. Calculated exactly; the horizontal axis is logarithmic')});

const AS=['Hear everyone','No false news','Listen to it all','Open minds','Clues are real'];
const strip=()=>{}; // the game draws its own tracker
add('assume',P3,'',[],()=>{
 title('So, problem solved?');const w=on(7)?Math.sin(K.T*13)*.006*P(7):0;at(960,860,1,()=>{ctx.translate(-960,-860);rise(P(0,.2),()=>{rr(270,330,1380,86,16,J);C('Say what you saw, and everyone guesses right',960,390,46,'#FFF',800)});who('rec',760,332,.62,{m:on(7)?'scared':'happy',arm:on(7)?'both':'hold',item:on(7)?'':undefined});who('det',1330,332,.62,{m:on(7)?'scared':'neutral',arm:'hold'});
 ['Everyone\nhears\neveryone','Nobody\nspreads\nfalse news','Everyone\nwants the\nwhole story','Everyone can\nchange their\nmind','Nobody\nfakes clues'].forEach((s,i)=>{const x=290+i*275,p=P(i+2);rise(p,()=>{rr(x,418,235,430,10,i%2?'#E9D9B5':'#F0E3C6','#C9AE74',4);circ(x+117,490,34,Y2);C(''+(i+1),x+117,505,42,'#FFF',900);s.split('\n').forEach((q,j)=>C(q,x+117,590+j*48,31,INK,700))},60)})},w);ln(230,850,1690,850,'#C9AE74',10)});

const NB=[120,210,1040,690];
add('village',P3,'',[],()=>{
 title('You only hear the people near you',{z:50});strip(1);const f=P(4),d=1-.72*f;al(out(t()/.6)*(1-P(1,1,.8)),()=>{ground(640,792,1140,50);line7.forEach((k,i)=>who(k,150+i*165,790,1,{m:'neutral',arm:'point',item:i%3===1?'blue':'red'}))});al(d,()=>net(V.P,V.E,[V.b],0,...NB,{r:13,np:L(1,1.2,2.2)*1.0+(on(2)?1:0),ep:L(3,0,2)}));
 if(f>0){const h=V.hi,Px=i=>[NB[0]+V.P[i][0]*NB[2],NB[1]+V.P[i][1]*NB[3]],nb=V.E.filter(e=>e.includes(h)).map(e=>e[0]===h?e[1]:e[0]);al(f,()=>{const a=Px(h);nb.forEach((j,i)=>{const b=Px(j);ln(...b,...a,INK,6);const q=(K.T*.7+i/6)%1;circ(mix(b[0],a[0],q),mix(b[1],a[1],q),8,Y);circ(...b,19,V.b[j]==='1'?R:B,INK,4)});circ(...a,26,V.b[h]==='1'?R:B,INK,6)})}
 [['120 people',1],['2/3 red, 1/3 blue',2],['Lines = friends',3],['Hears only 6 friends',4]].forEach(([s,i],n)=>rise(P(i,.5),()=>{rr(1260,300+n*130,540,96,20,i===4?'#FFF4D9':'#F3F4F6');X(s,1295,362+n*130,42,INK,{b:800})}));note('The village we really used in the simulations, 120 people')});

const ring=(cx,cy,R0,cen,cm,hs,draw,s=.62)=>{const ks=['a','f','e','d','b','pas'];ks.forEach((k,i)=>{const a=-Math.PI/2+i*Math.PI/3,x=cx+Math.cos(a)*R0,y=cy+Math.sin(a)*R0*.86;ln(cx,cy,x,y,'#C3C9D2',5)});ks.forEach((k,i)=>{const a=-Math.PI/2+i*Math.PI/3,x=cx+Math.cos(a)*R0,y=cy+Math.sin(a)*R0*.86;draw(i,x,y,cx,cy);head(k,x,y,s,hs(i))});circ(cx,cy,64*s/.62,'#FFF','#C3C9D2',4);head(cen,cx,cy+4,s*1.1,cm)};
add('rules',P3,'',[],()=>{
 title('Two ways of talking in the village');al(.25+.75*P(1),()=>{lab('Say only the guess',500,230,GR,44,800);const cs=[R,B,R,B,R,B];ring(500,530,230,'c',on(1)?'think':'neutral',()=>'neutral',(i,x,y,a,b)=>{if(!on(1))return;const q=((K.T*.55+i*.17)%1);at(mix(x,a,.25+q*.5),mix(y,b,.25+q*.5),1,()=>{rr(-37,-24,74,48,12,cs[i]);C(cs[i]===R?'Red':'Blue',0,9,25,'#FFF',800)})},.72)});al(P(1,4),()=>lab('Count votes, go with the majority',500,850,INK,40,800));
 al(.2+.8*P(2),()=>{lab('Say what you saw',1380,230,R,44,800);const cs=[R,B,R,R,B,R];ring(1380,530,230,'c',on(2)?'happy':'neutral',()=>'neutral',(i,x,y,a,b)=>{if(!on(2))return;const q=((K.T*.4+i*.17)%1);at(mix(x,a,.25+q*.45),mix(y,b,.25+q*.45),1,()=>{rr(-50,-24,100,48,10,'#FFFBEF','#B88E45',3);const n=['A','B','C','D','E','F'][i];X(n,-38,11,30,INK,{b:700});ball(24,0,15,cs[i])})},.72)});al(P(3),()=>lab('With names, each ball counts once',1380,850,J,40,800))});

const two=(Fa,Fb,fa,fb,o)=>{lab('Say only the guess',500,222,GR,40,800);lab('Say what you saw',1420,222,R,40,800);net(V.P,V.E,Fa,fa,110,250,780,520,{r:10.5});net(V.P,V.E,Fb,fb,1030,250,780,520,{r:10.5});const g=(F,f,x)=>{const s=F[Math.min(F.length-1,Math.floor(f))],v=pct(s);X([['Right:\x20',INK],[v+'%',v>50?R:B]],x,870,64,INK,{al:'c',b:900})};if(o.a)al(o.a,()=>g(Fa,fa,500));if(o.b)al(o.b,()=>g(Fb,fb,1420))};
add('twoways',P3,'',[],()=>{
 title('One village, two outcomes');const fa=100*Math.pow(L(1,1.2,6.5),1.3),fb=100*Math.pow(L(2,1,5.5),1.5);two(on(1)&&fa>0?V.a:[V.b],on(2)&&fb>0?V.e:[V.b],fa,fb,{a:P(1,1),b:P(2,1)});if(!on(1))al(P(0,.6),()=>{lab('At first, each dot is the ball in hand',960,870,GR,36)});note('This is one of the runs; red dots are people who guess right. Averaged over many runs in a village of 400, they end at 84% and 100%')});

add('echo',P3,'',[],()=>{
 const F=V.a[100],c=V.cmp,xs=c.map(i=>V.P[i][0]),ys=c.map(i=>V.P[i][1]),mx=(Math.min(...xs)+Math.max(...xs))/2,my=(Math.min(...ys)+Math.max(...ys))/2,z=I(0,.6,2.6),w=mix(780,3000,z),h=mix(520,2000,z),x=mix(110,640-mx*3000,z),y=mix(250,560-my*2000,z),px=i=>[x+V.P[i][0]*w,y+V.P[i][1]*h];
 ctx.save();ctx.beginPath();ctx.rect(-170,190,mix(2260,1370,z),740);ctx.clip();V.E.forEach(([a,b])=>{const q=c.includes(a)&&c.includes(b);ln(...px(a),...px(b),q?B:'#C3C9D2',q?mix(2,7,z):mix(2,3,z))});for(let i=0;i<120;i++)if(!c.includes(i))al(1-.6*z,()=>circ(...px(i),mix(10.5,22,z),F[i]==='1'?R:B,'#FFF',3));
 c.forEach((i,n)=>{const[a,b]=px(i),rd=mix(10.5,46,z);if(on(3)&&!on(4)){const q=(K.T*.8+n*.11)%1;al(1-q,()=>circ(a,b,rd+q*50,null,B,5))}circ(a,b,rd,B,'#FFF',4);al(P(1,1.6),()=>{circ(a,b,26,'#FFF');circ(a,b,18,V.b[i]==='1'?R:B)});if(V.b[i]==='1'&&on(2)){const q=.5+.5*Math.sin(K.T*5);al(P(2,1),()=>circ(a,b,56+q*6,null,R,6))}});ctx.restore();
 title('They keep each other blue');rise(P(1),()=>{at(1290,330,1,()=>{circ(0,0,40,B);circ(0,0,22,'#FFF');circ(0,0,15,R)});X('Outside: what they say',1360,318,38,INK,{b:700});X('Inside: the ball they hold',1360,372,38,INK,{b:700})});rise(P(2,.6),()=>X([['Of these 9,\x20',INK],['3 hold a red ball',R]],1250,500,42,INK,{b:800}));rise(P(3),()=>X('“My friends all say blue too.”',1250,610,42,B,{b:800}));rise(P(4),()=>{rr(1240,680,560,170,24,'#E8F0FA');X('Echo chamber',1280,750,54,B,{b:900});X('No lies needed',1280,812,36,INK)});note('Taken from the same run')});

add('drop2',P3,'',[],()=>{
 title('First, some people shout “tiger”',{z:50});strip(2);ground(960,892,1760,60);const g=L(3,1,2.6);['b','a','f'].forEach((k,i)=>{const e=L(1,i*.15,1.3),x=mix(-150,230+i*190,out(e))-g*900;if(g<1)who(k,x,890,1.25,{m:'scared',arm:g>0?'down':i===0?'point':'both',item:i===0?'gong':'',flip:g>0,walk:e<1||g>0,talk:talk(2)})});bub(430,530,'Blue box! Blue box! Blue box!',{p:U(2,-.1)*(1-P(3,.5,.3)),c:B,bg:'#E8F0FA',tc:B,z:46});
 if(on(2)&&!on(3))for(let i=0;i<3;i++){const q=(K.t-K.c[2]+i*.35)%1.05;al(1-q,()=>{ctx.beginPath();ctx.arc(640,610,80+q*420,-.5,.5);ctx.strokeStyle=B;ctx.lineWidth=8;ctx.stroke()})}
 ['c','e','d','pas','tel','off'].forEach((k,i)=>who(k,925+i*150,890,1.1,{m:on(5)?'think':on(2)?'worry':'neutral',arm:'point',item:i%3===1?'blue':'red',flip:false}));rise(P(4),()=>lab('The balls haven’t changed',1370,500,INK,44,800));rise(P(5),()=>C('Will it recover by itself?',520,640,48,Y2,800))});

add('rumor',P3,'',[],()=>{
 title('The rumor’s gone, the village is still blue');const fa=L(1,0,3)*20+80*L(1,3.2,2),fb=mix(0,20,L(4,0,2.2))+80*Math.pow(L(4,2.4,3.5),1.5);const pk=P(2,.3)*(1-P(3,-.2,.5));two(on(1)?V.d:[V.b],on(4)?V.h:[V.b],fa,fb,{a:P(1)*(1-pk),b:P(4)});if(pk>0)al(pk,()=>{for(let i=0;i<120;i++)circ(110+V.P[i][0]*780,250+V.P[i][1]*520,10.5,V.b[i]==='1'?R:B,'#FFF',2.5);lab('In their hands: 2/3 red',500,870,R,46,900)});
 if(on(1))al(P(1,.3),()=>lab(K.t<K.c[1]+3?'The rumor arrives':'The rumor has stopped',500,930,GR,30));if(on(4))al(P(4,.3),()=>lab(K.t<K.c[4]+2.3?'The rumor arrives':'The rumor has stopped',1420,930,GR,30))});

add('whyrumor',P3,'',[],()=>{
 title('Why does only one of them hold?');lab('Say only the guess',500,222,GR,40,800);al(.25+.75*P(1),()=>{ring(500,520,230,'c',on(1)?'worry':'neutral',()=>'neutral',(i,x,y,a,b)=>{if(!on(1))return;const q=((K.T*.6+i*.17)%1);at(mix(x,a,.22+q*.5),mix(y,b,.22+q*.5),1,()=>{rr(-37,-24,74,48,12,B);C('Blue',0,9,25,'#FFF',800)})},.72);ball(575,575,22,R)});rise(P(2),()=>lab('Friends keep the rumor going',500,850,B,40,800));
 lab('Say what you saw',1380,222,R,40,800);al(.25+.75*P(3),()=>{ground(1380,752,760,46);who('b',1170,750,1.25,{m:on(5)?'scared':'sure',arm:on(5)?'down':'point'});who('rec',1590,750,1.25,{m:on(5)?'happy':'think',arm:'hold',flip:true,talk:talk(4)})});bub(1180,425,on(5)?'Er…':'It’s blue!',{p:U(3),c:B,bg:'#E8F0FA',tc:B,z:42});bub(1590,425,'What ball did you see?',{p:U(4,-.1),c:J,z:42});
 rise(P(5,1.2),()=>{rr(1130,790,500,110,16,'#FFFBEF','#B88E45',4);[R,B,R,R].forEach((c,i)=>ball(1190+i*62,845,20,c));ctx.save();ctx.setLineDash([10,8]);rr(1440,812,160,66,12,null,'#9AA4B2',3);ctx.restore();C('Rumor?',1520,856,32,'#9AA4B2',700);ln(1450,870,1450+140*P(5,2.5,.5),820,R,6)})});

add('drop3',P3,'',[],()=>{
 title('Not everyone wants the whole story',{z:48});strip(3);ground(960,892,1700,60);obj('stall2',1640,880,.95);[['off',380,2,['Too much confuses people.','Just give the conclusion.'],'no'],['pas',900,4,['Sixty, seventy percent…','So is there a tiger?'],'doubt'],['e',1390,6,['Get to the point.'],'neutral']].forEach(([k,x,i,s,m])=>{al(.4+.6*P(i-1),()=>who(k,x,890,1.4,{m:on(7)?'neutral':m,arm:on(i)?'point':'hold',talk:talk(i)}));bub(x,490,s,{p:U(i,-.1),z:34})})});

const card3=[['rec','Mohist','#E3F1EE',J,['Hears: clues + conclusions','Says: what they saw,','how sure, + the conclusion']],['tel','Storyteller','#FBF0DA',Y2,['Hears: clues + conclusions','Says: conclusions only','To keep it simple']],['pas','Passer-by','#ECEDF2',GR,['Hears: conclusions only','Says: conclusions only','Just wants: tiger or not?']]];
add('types',P3,'',[],()=>{
 title('Three kinds of people');card3.forEach(([k,n,bg,c,ls],i)=>{const x=120+i*570,p=P(i+1);al(i===0||!on(4)?1:1-.7*P(4),()=>rise(.15+.85*p,()=>{rr(x,190,540,740,26,bg,i===0&&on(4)?J:null,6);al(p,()=>{who(k,x+270,610,1.3,{m:['happy','sure','neutral'][i],arm:i===1?'point':i===2?'down':'hold',talk:talk(i+1)});C(n,x+270,700,56,c,900);ls.forEach((s,j)=>al(P(i+1,.5+j*.7),()=>X(s,x+56,764+j*54,34,INK,{b:600})))})}))})});

add('mozi',P3,'',[],()=>{
 title('Mozi’s Three Tests');ground(330,892,480,56);who('rec',320,890,1.65,{m:'happy',arm:on(1)?'point':'hold',talk:talk(0,1)});[['Root','Has anything like this happened before?','“Trace it up to the deeds of the sage kings of old”'],['Source','Did anyone see it or hear it themselves?','“Trace it down to what the people really heard and saw”'],['Use','If we act on it, does it do people good?','“See whether it benefits the state and its people”']].forEach((q,i)=>{const h=i===1?P(5):0;al(i!==1?1-.6*P(5):1,()=>rise(P(i+2),()=>at(1210,310+i*215,1+.04*h,()=>{rr(-560,-90,1120,180,24,h?'#E3F1EE':'#F3F4F6',h?J:null,6);at(-470,0,U(i+2,.1),()=>{circ(0,0,60,h?J:'#7C8796');C(q[0],0,11,fit(q[0],38,100,900),'#FFF',900)});X(q[1],-380,-6,42,INK,{b:800});X(q[2],-380,54,34,GR)})))});al(P(1),()=>{});note('Quoted from Mozi, “Against Fatalism I”')});

const c0=[33,43,50,69,85,95,96,100,100,100],cb=[32,30,36,39,50,51,52,46,51,57],c2=[3,3,4,4,7,11,14,18,22,26],hx=a=>a.map((v,i)=>[i*10,v]),HA={x:[0,90],y:[0,100],yt:[0,25,50,75,100],xt:[0,10,20,30,40,50,60,70,80,90],xf:v=>v+'%',xl:'Share of Mohists'};
const crowd=(x,y,n,gp,mo)=>{for(let i=0;i<10;i++){const r=i<n;head(r?'rec':i%2?'pas':'tel',x+(i%5)*gp,y+Math.floor(i/5)*gp*1.05,.62,mo?mo(i,r):r?'happy':'neutral')}};
add('half',P3,'',[],()=>{
 title('Half speaking clearly is enough');const A=axes(210,210,960,590,{...HA,p:P(0)}),q=on(4)?mix(.5,.556,0)+.444*I(4,2.5,2):on(3)?mix(.02,5/9,I(3,0,2.2)):P(2)*.02;const qq=on(4)?5/9+4/9*I(4,2.5,2):q;line(A,hx(c0),J,qq,{dots:1});if(on(4)){const g=.5+.5*Math.sin(K.T*5);al(1-P(5),()=>circ(A.X(50),A.Y(95),24+6*g,null,Y,6))}
 al(P(0,.5),()=>crowd(1340,290,on(3)?Math.round(5*I(3,0,2.2)):0,105,(i,r)=>r?'happy':on(4)?'happy':'worry'));num('33%','Passers-by right, with no Mohists',1290,600,GR,P(2)*(1-P(4,-.4,.4)),100);num('95%','Passers-by right, with half Mohists',1290,600,J,P(4),130);rise(P(5),()=>{rr(1275,700,530,150,22,'#E3F1EE');X('Same passers-by,',1305,764,38,INK,{b:700});X('but someone checked',1305,820,38,J,{b:800})});note('Share of passers-by who guess right; village of 400, average of many runs; the rest: storytellers and passers-by, about 3:4')});

add('both',P3,'',[],()=>{
 title('Don’t forget the conclusion');const A=axes(210,210,960,590,HA);line(A,hx(c0),J,1,{dots:1});X('clue + conclusion',A.X(1),A.Y(84),34,J,{b:800});line(A,hx(cb),'#8A94A3',I(4,0,2.6),{dots:1});al(P(4,1.5),()=>X('clue and odds only',A.X(56),A.Y(38),34,GR,{b:800}));
 ground(1540,812,560,44);who('rec',1400,810,1.1,{m:'neutral',arm:'hold',talk:talk(2,5)});who('pas',1690,810,1.1,{m:on(5)?'happy':on(3)?'no':'neutral',flip:true});if(!on(5))bub(1410,500,['I saw a red ball,','I’m 67% sure'],{p:U(2,-.1),c:J,z:36,dx:0});if(on(3)&&!on(5))bub(1700,500,'?',{p:U(3),z:52});if(on(5))bub(1410,500,['I saw a red ball,','I’m 67% sure.',[['So, no tiger!',R]]],{p:U(5),c:J,z:36,dx:60});rise(P(5,2.4),()=>C('Give them both',1540,890,52,J,900));note('Vertical axis: share of passers-by who guess right; same setup as the last chart')});

add('whyhalf',P3,'',[],()=>{
 title('Half will do: passers-by switch easily');const n=on(2)?Math.min(3,Math.floor((K.t-K.c[2]-.8)/.9)+1):0,sw=P(2,5.2,.4);ring(600,545,330,'pas',sw>.5?'happy':'doubt',()=>'neutral',(i,x,y,a,b)=>{},.95);const ks=6;for(let i=0;i<6;i++){const a=-Math.PI/2+i*Math.PI/3,x=600+Math.cos(a)*330,y=545+Math.sin(a)*330*.86,r=on(2)&&i%2===0&&i/2<n||on(3)&&P(3,1+i*.4)>.5;const c=r?R:B;rr(x+46,y+14,82,52,13,c);C(r?'Red':'Blue',x+87,y+50,29,'#FFF',800)}
 const s=sw>.5;at(600,632,1,()=>{rr(-80,20,160,66,16,s?R:B);C(s?'Says red':'Says blue',0,63,30,'#FFF',800)});
 al(P(1),()=>{X('Own ball',1120,330,38,GR,{b:700});ball(1320,317,26,R)});al(P(1,.8),()=>{const r=Math.max(0,n)+1,b=6-Math.max(0,n);X('Red',1100,470,38,R,{b:800});X('Blue',1100,570,38,B,{b:800});for(let i=0;i<r;i++)rr(1190+i*74,425,62,62,14,R);for(let i=0;i<b;i++)rr(1190+i*74,525,62,62,14,B);X(r+(r===1?' vote':' votes'),1190+6.2*74+20,472,42,R,{b:800});X(b+'\x20votes',1190+6.2*74+20,572,42,B,{b:800})});rise(P(4),()=>{rr(1110,700,680,120,24,'#FFF4D9');C('Is anyone really that easy to sway?',1450,774,37,Y2,800)})});

add('drop4',P3,'',[],()=>{
 title('The first idea is hard to change',{z:50});strip(4);al(1,()=>{ground(260,600,300,36);ground(1110,600,300,36);who('rec',250,598,1.1,{m:on(2)?'think':'neutral',arm:'hold'});who('pas',1100,598,1.1,{m:on(3)?'no':'neutral'})});
 rise(P(2),()=>{const v=mix(70,42,I(2,2.6,2.6));X('Blue, about\x20'+Math.round(v/10)+'0%',430,390,44,INK,{b:800});rr(430,420,440,46,14,'#E3E6EA');rr(430,420,4.4*v,46,14,B);X('Can slowly turn it down',430,530,38,J,{b:800})});rise(P(3),()=>{const q=on(3)&&K.t<K.c[3]+6?Math.sin(K.T*22)*3*P(3,2):0;at(1400+q,420,1,()=>{rr(-120,-84,240,160,22,B,'#1E4E86',8);C('Blue',0,26,84,'#FFF',900)});X('All or nothing',1280,560,38,B,{b:800})});
 const row=(y,n,i,s,c,o)=>al(P(i),()=>{X(s,200,y+14,36,c,{b:800});['a','f','e','d','b','c'].forEach((k,j)=>{const r=P(i,o+j*.3)>.5&&j<n;head(k,720+j*140,y,.62,'neutral');rr(750+j*140,y+6,62,38,10,r?R:B);C(r?'Red':'Blue',781+j*140,y+33,21,'#FFF',800)});const ok=K.L(i,o+n*.3+.3,.1)>=1;al(ok?1:0,()=>tag('Switches!',1660,y+14,R,1,36))});row(720,3,4,'Open to change: 3 friends',J,1);row(850,6,5,'First idea sticks: all 6',R,.5)});

add('anchor',P3,'',[],()=>{
 title('Same village, very different result');const A=axes(210,210,960,590,HA),q=I(1,.3,3.4);line(A,hx(c0),J,1,{dots:1,w:6});const m=c0.map((v,i)=>mix(v,c2[i],q));line(A,hx(m),R,1,{dots:1,w:8});X('open to change',A.X(3),A.Y(84),34,J,{b:800});al(P(1,2.5),()=>X('first idea sticks',A.X(54),A.Y(28),34,R,{b:800}));al(P(1,1),()=>ln(A.X(50),A.Y(95),A.X(50),A.Y(m[5]),Y,5,[10,8]));
 rise(P(1),()=>{X(Math.round(mix(95,11,q))+'%',1290,340,140,q>.5?R:J,{b:900});X('Passers-by right, with half Mohists',1290,396,34,INK)});num('26%','Passers-by right, with 90% Mohists',1290,510,R,P(2),84);if(on(2)){circ(A.X(90),A.Y(26),24,null,Y,6)}rise(P(3),()=>{ground(1540,892,540,40);who('pas',1360,890,.74,{m:'no',arm:'hold',item:''});who('rec',mix(1900,1620,out(L(3,1.5,2))),890,.74,{m:'worry',arm:'point',flip:true,walk:mv(3,1.5,2),talk:talk(4)});bub(1365,688,'Blue!',{p:U(3),c:B,tc:B,bg:'#E8F0FA',z:34})});note('Vertical axis: share of passers-by who guess right; everything else as before')});

add('firstset',P3,'',[],()=>{
 title('How to say the first sentence');ln(960,200,960,920,'#E3E6EA',4);ground(460,892,760,52);ground(1440,892,760,52);const f=on(8)&&L(8,2.6,.1)>=1;
 const m=(x,i,tx,c,bg,tc,ok)=>{al(.35+.65*P(i-1),()=>{who('off',x-180,890,1.45,{m:f?'neutral':i===3?'sure':'think',arm:on(i)&&i===3?'point':'hold',talk:talk(i)||f&&K.t<K.e[8]});['pas','d'].forEach((k,j)=>who(k,x+90+j*170,890,1.05,{m:f?(i===3?'doubt':'happy'):on(i+1)?(i===3?'scared':'neutral'):'neutral',flip:true,arm:i===4?'hold':'down'}))});if(!f)bub(x-170,455,tx,{p:U(i,-.1),c,bg,tc,z:44,dx:80});else bub(x-170,455,['Correction: with more clues,','it should be the red box.'],{p:U(8,2.6),c:R,bg:'#FDEDEA',tc:R,z:38,dx:80})};
 m(460,3,'Blue box, for certain!',B,'#E8F0FA',B);m(1440,6,['About 67% blue so far.','We’re still checking.'],J,'#FFF',INK);if(!f){al(P(4),()=>tag('Believed at once',630,520,B,1,34));al(P(7),()=>tag('Not listening',1610,520,GR,1,34))}
 al(P(1)*(1-P(2,-.3,.3)),()=>{[B,B,R].forEach((c,i)=>ball(880+i*80,330,32,c,1))})});

add('firstwords',P3,'',[],()=>{
 title('Too certain at first, hard to correct');const A=axes(210,210,960,590,{x:[0,60],y:[0,100],yt:[0,25,50,75,100],xt:[0,10,20,30,40,50,60],xl:'Rounds of talking'});ln(A.X(20),A.Y(100),A.X(20),A.Y(0),INK,3,[8,8]);X('public correction',A.X(20)+14,A.Y(95),30,INK,{b:700});line(A,V.cc.map((v,i)=>[i,v]),B,I(0,.4,4),{w:8});line(A,V.pp.map((v,i)=>[i,v]),J,I(1,.4,4),{w:8});al(P(0,3.5),()=>X('“for certain” first',A.X(30),A.Y(28),34,B,{b:800}));al(P(1,3.5),()=>X('“about 67%” first',A.X(27),A.Y(78),34,J,{b:800}));
 num('40%',['First “for certain”: passers-by','right after the correction'],1290,340,B,P(0,3),120);num('71%',['First “about”: passers-by','right after the correction'],1290,590,J,P(1,3),120);rise(P(2),()=>{rr(1275,720,530,160,22,'#E3F1EE');X('Say you’re not sure,',1310,788,37,J,{b:800});X('and leave room to correct',1310,846,37,J,{b:800})});note('Vertical axis: share of passers-by who guess right; 50% Mohists, 20% storytellers, 30% passers-by, first ideas stick')});

add('pure',P3,'',[],()=>{
 title('What happens to those who know?');ground(960,892,1500,60);const aw=P(5,2,1.5);al(P(1,-.3),()=>who('det',760,890,1.7,{m:on(5)?'worry':'think',arm:on(4)?'up':'hold',talk:talk(4)}));['pas','tel','d'].forEach((k,i)=>who(k,1180+i*190+aw*90,890,1.25,{m:on(3)&&!on(5)?'scared':'neutral',flip:!on(5),arm:on(3)&&!on(5)?'point':'down',talk:i===0&&talk(3)}));bub(1190,520,'Everyone says there’s a tiger!',{p:U(3,-.1)*(1-P(5,0,.3)),c:B,bg:'#E8F0FA',tc:B,z:42,dx:120});bub(770,420,'Who saw it?',{p:U(4,-.1)*(1-P(5,0,.3)),c:J,z:50});al(P(5,1.5)*(1-P(6)),()=>bub(770,420,'……',{z:50}));
 al(P(2)*(1-P(6,0,.5)),()=>{tag('Only trusts clues',300,440,J,1,40);tag('Ignores conclusions',300,540,GR,1,40)});al(P(6),()=>{who('rec',mix(-150,420,out(L(6,1,2.4))),890,1.5,{m:'happy',arm:'hold',walk:mv(6,1,2.4)})})});

add('circle',P3,'',[],()=>{
 title('Closer together, further from the rest');const U_=V.pu,q=L(1,.8,7),T_=q*150,m=io(q),px=i=>[130+mix(U_.P[i][0],U_.Q[i][0],m)*1050,210+mix(U_.P[i][1],U_.Q[i][1],m)*690];const CO={0:J,2:'#E0A52E',3:'#9AA4B2'};
 U_.H.forEach(([a,b,s,e])=>{const o=cl((T_-s)/4+(s===0?1:0))*(1-cl((T_-e)/4));if(o<=0)return;const d=U_.ty[a]==='0'&&U_.ty[b]==='0';al(o*(d?.9:.6),()=>ln(...px(a),...px(b),d?J:'#BFC6D0',d?3.5:2))});
 for(let i=0;i<120;i++){const k=U_.ty[i];circ(...px(i),k==='0'?17:10,CO[k],'#FFF',3)}if(on(2)&&!on(3)){let sx=0,sy=0,n=0;for(let i=0;i<120;i++)if(U_.ty[i]==='0'){const a=px(i);sx+=a[0];sy+=a[1];n++}al(P(2),()=>circ(sx/n,sy/n,170+5*Math.sin(K.T*4),null,Y,7))}
 al(1,()=>{[['Detective',J],['Storyteller','#E0A52E'],['Passer-by','#9AA4B2']].forEach(([s,c],i)=>{circ(1302+i*200,225,13,c);X(s,1324+i*200,235,28,INK,{b:600})})});al(P(1),()=>X(`Round ${Math.round(T_)}`,1290,310,38,GR,{b:700}));num('100%','Detectives right',1290,440,J,P(2),100);num('4%','Passers-by outside the circle right',1290,610,R,P(3),100);rise(P(4),()=>{X('66% → 27%',1290,780,84,INK,{b:900});X('Others who still know a detective',1290,834,34,INK)});note('One run, 120 people; numbers: average of many runs, village of 400, 20% detectives, 30% storytellers, 50% passers-by, first ideas stick')});

add('drop5',P3,'',[],()=>{
 title('Some people fake clues',{z:50});strip(5);ground(430,852,500,52);ground(1330,852,980,56);who('b',430,850,1.45,{m:on(3)?'sure':'think',arm:['down','point',P(1,1.5)],item:'blue',ip:U(1,1.6),talk:talk(3)});al(P(1,2.2),()=>{at(594,584,1,()=>{C('Fake',0,0,0,INK);});tag('FAKE',650,590,INK,1,26)});bub(440,460,'I really did see a blue ball!',{p:U(3,-.1),c:B,bg:'#E8F0FA',tc:B,z:42});al(P(2),()=>lab('Make one up',430,925,INK,40,800));
 if(on(4))[2,1,3,0,4].forEach(j=>{const q=P(4,.5+Math.abs(j-2)*.35,.7),x=mix(1330,960+j*185,q);al(P(4),()=>who('b',x,850,1.2,{m:'sure',arm:'point',item:'blue',talk:on(5)&&(Math.floor(K.T*2)%5===j)}));if(j!==2)al(q,()=>{at(x,850-262*1,1,()=>{const c=['#E8C27A','#E27D9C','','#5FA8A0','#8C7BB5'][j];rr(-50,-14,100,24,8,c)})});bub(x+4,505,'Saw blue',{p:U(4,1.6+j*.25),c:B,bg:'#E8F0FA',tc:B,z:26})});al(P(4,1),()=>lab('Pretend to be five people, one sighting each',1330,925,INK,40,800))});

add('count',P3,'',[],()=>{
 title('Count, and you’ll see the difference');const d=54,rx=230,bx=1010,by=800,cell=(x,i,f)=>{const a=i%10,b=Math.floor(i/10);f(x+a*d,by-b*d)};for(let i=0;i<60;i++){const q=cl((K.t-K.c[1]-2.6-i*.02)/.4);if(q>0)cell(rx,i,(a,b)=>ball(a,mix(b-300,b,out(q)),23,R,q))}for(let i=0;i<30;i++){const q=cl((K.t-K.c[1]-4-i*.03)/.4);if(q>0)cell(bx,i,(a,b)=>ball(a,mix(b-300,b,out(q)),23,B,q))}
 for(let i=30;i<40;i++){const q=P(2,.8+(i-30)*.06);if(q>0)cell(bx,i,(a,b)=>circ(a,mix(b-200,b,q),21,'#FFF',B,5))}for(let i=40;i<80;i++){const r=Math.floor((i-40)/10),q=P(4,1+r*.5+(i%10)*.03,.5);if(q>0)cell(bx,i,(a,b)=>circ(a,mix(b+d*(r+1),b,q),21,'#FFF',B,5))}
 const fake=on(4)?10+40*cl((K.t-K.c[4]-1)/2):on(2)&&K.t>K.c[2]+.8?10:0;al(P(1,3),()=>{C('60 red balls',rx+243,880,46,R,900)});al(P(1,4.4),()=>{C(`${30+Math.round(fake/10)*10} blue balls`,bx+243,880,46,B,900)});
 if(fake)al(1,()=>{X('Hollow = fake',bx+560,by-3.4*d,34,B,{b:700});X(Math.round(fake/10)*10+'\x20balls',bx+560,by-3.4*d+56,46,B,{b:900})});al(P(1,.2)*(1-P(1,2.2,.4)),()=>{for(let i=0;i<100;i++){const a=i%20,b=Math.floor(i/20);circ(300+a*70,330+b*80,25,i<10&&K.t>K.c[1]+.7?'#4A4250':'#E3D6BE')}al(P(1,.7),()=>lab('10 liars',300+4.5*70,290,INK,34,800))});
 const v=on(5)?['60 to 80: everyone guesses wrong',B,5]:on(3)&&!on(4)?['60 to 40: everyone guesses right',R,3]:null;if(v)at(960,260,U(v[2]),()=>{const w=K.M(v[0],54,900)+80;rr(-w/2,-62,w,96,22,v[1]);C(v[0],0,6,54,'#FFF',900)});note('Among the honest people, two thirds still saw a red ball')});

const FX=[0,2,5,10,15,20,25,30],f1=[100,100,100,100,100,97,53,1],f5=[100,100,96,0,0,0,0,0],f0=[100,93,18,0,0,0,0,0];
add('fake',P3,'',[],()=>{
 title('More repeats, fewer liars needed');const A=axes(210,210,960,590,{x:[0,30],y:[0,100],yt:[0,25,50,75,100],xt:[0,5,10,15,20,25,30],xf:v=>v+'%',xl:'Share of liars',p:P(0)}),z=a=>a.map((v,i)=>[FX[i],v]);line(A,z(f0),'#9AA4B2',I(0,.5,2),{dots:1,w:5});line(A,z(f1),R,I(1,0,3.4),{dots:1,w:8});line(A,z(f5),Y,I(2,0,2.4),{dots:1,w:8});al(P(0,1.6),()=>X('guess only',A.X(1.2),A.Y(8),28,GR,{b:700}));al(P(1,1.4),()=>X('each counts once',A.X(9),A.Y(88),34,R,{b:800}));al(P(2,1.4),()=>X('each counts five times',A.X(8.6),A.Y(45),34,Y2,{b:800}));
 const grid=(n,y,p,c)=>al(p,()=>{for(let i=0;i<n;i++)head(i===0?'b':['a','c','e','d','f','pas'][i%6],1320+(i%8)*62,y+Math.floor(i/8)*64,.36,i===0?'sure':'neutral');circ(1320,y,30,null,c,5)});al(1-P(3,-.2,.4),()=>{rise(P(1),()=>X('1 in every 4',1290,330,72,R,{b:900}));grid(4,400,P(1,.6),R);rise(P(2),()=>X('1 in every 16',1290,570,72,Y2,{b:900}));grid(16,640,P(2,.6),Y)});
 if(on(3)){const m=I(3,4,1);for(let i=4;i>=0;i--){const y=mix(300+i*104,380,m);al(P(3,i*.15)*(i?1-P(3,4.9,.3):1),()=>{rr(1290,y-44,500,88,14,'#FFFBEF','#B88E45',4);ball(1345,y,24,B);X('Seen by: Ah-Hu',1390,y+13,38,INK,{b:700})})}al(P(3,5),()=>{X('Same name, counts once',1290,500,42,J,{b:800})})}al(P(4),()=>{ground(1540,892,480,40);who('king',1500,890,.84,{m:'think',arm:'think',item:''});bub(1510,648,'Did each of them see it?',{p:U(4,.8),z:38,c:Y})});note('Vertical axis: share of people who guess right. Network of 600 people with some hubs; liars placed at random, first ideas don’t stick')});

add('answers','','',[],()=>{
 title('Back to the three questions');[['Where do rumors come from?',['People say conclusions, not the clues in their hands.'],B],['Does saying it help?',['Yes. Say what you saw, how sure, then the conclusion.'],J],['Does it work in real life?',['Partly. Don’t sound too certain, and ask who saw it.'],Y2]].forEach((q,i)=>rise(P(i+1),()=>{const y=270+i*210;rr(120,y-70,1180,180,24,'#F6F6F3');at(200,y+20,U(i+1,.1),()=>{circ(0,0,46,q[2]);C(''+(i+1),0,18,52,'#FFF',900)});X(q[0],280,y+4,46,INK,{b:800});al(P(i+1,1.4),()=>X(q[1][0],280,y+66,36,GR))}));ground(1580,892,520,52);who('rec',1480,890,1.3,{m:'happy',arm:'hold',talk:talk(1,2,3)});who('pas',1700,890,1.3,{m:'happy'})});

add('back','','',[],()=>{
 street({bare:1});obj('house',1560,842,1.9);if(!on(5))title('The same three people, with half a sentence more each',{st:1});[['a',1030,1,['I saw a shadow,','a long way off.','60% tiger, I’d say.']],['c',660,2,['I didn’t see it.','The first person','told me.']],['b',290,3,['I didn’t see it','either. Those two','told me.']]].forEach(([k,x,i,s],n)=>{who(k,x,900,1.3,{m:on(i)?'neutral':'think',arm:on(i)?'point':'down',talk:talk(i)});al(n&&on(4)?1-.6*P(4):1,()=>bub(x+5,545,s,{p:U(i,-.1)*(1-P(5,0,.4)),c:n?'#8A94A3':J,z:31}))});
 who('king',1480,900,1.45,{m:on(4)?'happy':'think',arm:on(5)?['hold','point',0]:'hold',flip:true,item:''});
 if(on(4)){const q=P(4,3.5,1),x=1770;al(P(4,2.5)*(1-q),()=>tiger(x-20,905,.62,{sil:1}));al(q,()=>cat(x,905,.95,{flip:true}))}
 al(P(5,0,1),()=>{const q=ctx.createLinearGradient(0,0,0,560);q.addColorStop(0,'rgba(252,252,250,.9)');q.addColorStop(.75,'rgba(252,252,250,.8)');q.addColorStop(1,'rgba(252,252,250,0)');ctx.fillStyle=q;ctx.fillRect(-300,-100,2520,660)});[['Did you see it yourself, or did someone tell you?',6,250],['How sure are you?',7,410]].forEach(([s,i,y])=>at(960,y,U(i,-.1),()=>{const z=58,w=K.M(s,z,900)+110;rr(-w/2,-80,w,122,30,'#FFF',Y,6);C(s,0,3,z,INK,900)}))});
add('end','','',[],()=>{ground(960,800,1000,70);cat(960,800,2.1,{});rise(P(0),()=>{C('A Society in One Ball',960,360,120,INK,900);C('How information and truth travel',960,450,46,GR,500)});al(P(0,1.5),()=>C('The numbers for the village and the boxes come from simulation or exact calculation.',960,918,24,'#7A8391'));al(P(0,1.5),()=>C('The story is from Strategies of the Warring States (Book of Wei), the Three Tests from Mozi (Against Fatalism I).',960,956,24,'#7A8391'))});
return S}
/* compose a full frame at absolute time T */
function makeFilm(ctx,Path2D_,ART,V,TM,kit){const K=kit(ctx,Path2D_,ART),S=makeScenes(K,V,ctx),F=.35;
 const scene=(i,T)=>{const s=S[i],m=TM.scenes[i];K.t=T-m.start;K.T=T;K.c=m.c;K.e=m.e;K.D=m.dur;ctx.save();s.draw();if(s.part){const z=24;const w=K.M(s.part,z,700)+36;K.al(Math.min(1,K.t/.5),()=>{K.rr(120,36,w,42,10,'#ECEEF1');K.X(s.part,138,66,z,K.GR,{b:700})})}ctx.restore()};
 return{S,K,total:TM.total,at:T=>{let i=TM.scenes.findIndex(m=>T<m.start+m.dur);return i<0?S.length-1:i},
 draw(T,sub=true){T=Math.max(0,Math.min(TM.total-.001,T));const i=this.at(T),m=TM.scenes[i],u=T-m.start;ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.fillStyle=K.BG;ctx.fillRect(0,0,1920,1080);scene(i,T);
  const f=Math.max(i?1-u/F:1-u/.8,(u-m.dur+F)/F);if(f>0){ctx.globalAlpha=Math.min(1,f);ctx.fillStyle=K.BG;ctx.fillRect(0,0,1920,1080);ctx.globalAlpha=1}
  if(sub){const q=m.subs.find(s=>u>=s[0]&&u<s[1]);if(q){const w=K.M(q[2],42,600)+64;K.rr(960-w/2,972,w,74,18,'rgba(27,36,51,.86)');K.C(q[2],960,1024,42,'#FFF',600)}}}}}
if(typeof module!=='undefined')module.exports={makeScenes,makeFilm};
