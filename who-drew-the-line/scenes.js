/* Pictures of every scene. Each scene is a pure function of time and of the steps already reached (cues). */
function makeScenes(K,V,ctx){
const{R,B,J,Y,Y2,INK,GR,cl,out,io,back,mix,al,at,rise,P,L,I,U,on,talk,X,C,bub,who,cat,ground,street,circ,rr,ln,arrow,axes,line,title,note,pth}=K;
const S=[],add=(id,draw)=>S.push({id,draw}),Z=V.makeTown(K,ctx),{CAT,DOG}=Z,mk=V.makeVillage,mf=V.makeFriends;K.Z=Z;
const pill=(s,x,y,c=INK,z=40,p=1)=>at(x,y,p,()=>{const w=K.M(s,z,800)+56;rr(-w/2,-z*.95,w,z*1.72,z*.5,c);C(s,0,z*.27,z,'#FFF',800)});
const card=(x,y,w,h,c='#FFFBEF',b='#C9AE74')=>rr(x,y,w,h,22,c,b,4);
/* ---- the runs, computed here with the same code as the playground ---- */
const rec=(o,steps)=>{const v=mk(o),T={w:v.p.w,h:v.p.h,R:v.R,snaps:[v.snap()],st:[v.stats()],v};const go=n=>{for(let i=0;i<n;i++){const m=v.step();if(!m.length&&!v.p.drift)break;T.snaps.push(v.snap());T.st.push(v.stats())}};steps(v,go,T);return T};
const SEED=771,memo={},lazy=(k,f)=>()=>memo[k]||(memo[k]=f());
const TOWN=lazy('t',()=>rec({seed:SEED},(v,go,T)=>{go(60);T.mid=T.snaps.length-1;v.set({drift:.02});go(200)}));
const EASY=lazy('e',()=>rec({seed:SEED},(v,go,T)=>{go(60);T.snaps=[v.snap()];T.st=[v.stats()];v.set({want:0,drift:.02});go(200)}));
const LONG=lazy('l',()=>{const T=TOWN();return{...T,snaps:T.snaps.slice(T.mid),st:T.st.slice(T.mid)}});
const HIGH=lazy('h',()=>rec({seed:10,want:.7},(v,go)=>go(60))),HIGH2=lazy('h2',()=>rec({seed:10,want:.7,anywhere:true},(v,go)=>go(60)));
const HALF=lazy('b',()=>rec({seed:14,want:.5},(v,go)=>go(60))),OFF=lazy('o',()=>rec({seed:136,want:0,start:'assigned'},()=>{}));
const FR=(h,seed)=>lazy('f'+h,()=>{const v=mf({hide:h,seed}),E=[v.edges()],st=[v.stats()];for(let i=0;i<100;i++){v.step();E.push(v.edges());st.push(v.stats())}return{E,st,n:v.N}});const F0=FR(0,2),F5=FR(.5,4),F8=FR(.8,3);
const TX=110,TY=178,TC=71,PX=1440;
const stat=(T,f,k='same')=>{const i=Math.max(0,Math.min(T.st.length-1,Math.floor(f))),j=Math.min(T.st.length-1,i+1);return mix(T.st[i][k],T.st[j][k],f-i<0?0:Math.min(1,f-i))*100};
const moodAt=(T,f)=>{const i=Math.floor(f),s=T.snaps[Math.min(i,T.snaps.length-1)],R_=T.R,w=T.w,h=T.h;return(want)=>q=>{const x=q%w,y=(q/w)|0,k=R_[s[q]].k;let a=0,b=0;for(let d=-1;d<2;d++)for(let e=-1;e<2;e++)if((d||e)&&x+d>=0&&x+d<w&&y+e>=0&&y+e<h){const r=s[q+d+e*w];if(r>=0){b++;if(R_[r].k===k)a++}}return b&&a/b<want-1e-9}};
const big=(v,lab,y,c=INK,p=1)=>al(p,()=>{[].concat(lab).forEach((s,i)=>X(s,PX,y+i*44,34,GR,{b:700}));const q=y+[].concat(lab).length*44+76;X(Math.round(v)+'%',PX,q,108,c,{b:900});rr(PX,q+26,400,20,10,'#E4DCC8');rr(PX,q+26,Math.max(20,400*v/100),20,10,c)});
const same=(v,y=250,p=1)=>big(v,['鄰居裡，','跟自己同類的'],y,v>65?R:J,p);
const kin=(x,y,o={})=>who('kid',x,y,1.05,{item:'',...o});

/* the town as they find it, and the rewind */
add('meet',()=>{const T=TOWN(),end=T.snaps.length-1,f=on(5)?mix(end,0,I(5,.3,5)):end;title(on(5)?'把時間倒回去':'分成一塊一塊的鎮');Z.map(T,f,TX,TY,TC,{line:P(4)*(1-P(5,0,.3))});
 if(!on(5)){if(on(2))rise(P(2),()=>Z.body(2,1530,890,1.2,{m:'ok',talk:talk(2),wave:!on(3)}));if(on(3))rise(P(3),()=>Z.body(1,1765,890,1.2,{m:'ok',talk:talk(3),wave:!on(4),flip:true}));if(!on(2))rise(P(0),()=>{kin(1590,890,{m:on(1)?'worry':'happy',arm:on(1)?'think':'down'});cat(1760,890,.95,{flip:true})});if(on(4))rise(P(4),()=>{card(1420,300,430,150,'#FDEDEA',R);C('誰畫的線？',1635,397,62,R,900)})}
 else{same(stat(T,f));rise(P(5,5.3),()=>{X('回到還混著住',PX,640,46,INK,{b:800});X('的時候',PX,700,46,INK,{b:800})})}});
K.cover=()=>{const T=TOWN();Z.map(T,T.snaps.length-1,-20,-20,109)};

add('mixed',()=>{const T=TOWN();title('很久以前');Z.map(T,0,TX,TY,TC);if(on(1))same(stat(T,0),250,P(1));if(on(2))rise(P(2),()=>{card(PX-20,600,450,250,'#FFFFFF',Y);X('小小的願望：',PX+12,662,36,GR,{b:700});X('周圍的鄰居，',PX+12,722,42,INK,{b:800});X([['至少 3 成',R],['跟我',INK]],PX+12,780,42,INK,{b:900});X('一樣',PX+12,834,42,INK,{b:900})});if(!on(1))rise(P(0),()=>{kin(1590,890,{m:'happy'});cat(1760,890,.95,{flip:true})})});

/* what the wish means: eight neighbours */
const nine=(x,y,c,ks,m,p=1)=>at(x,y,p,()=>{rr(-c*1.5-14,-c*1.5-14,c*3+28,c*3+28,24,'#DCE8CC','#A9BE93',5);ks.forEach((k,i)=>{if(!k)return;const a=(i%3-1)*c,b=((i/3|0)-1)*c,mid=i===4;rr(a-c*.45,b-c*.45,c*.9,c*.9,c*.18,k===1?'#FBE2BF':'#C6DFEE',mid?m==='sad'?'#C22E1E':J:null,10);Z.head(k,a,b+c*.06,c*.0072,mid?m:'ok',{ph:i})})});
add('rule',()=>{title('三成是多少？');nine(560,520,190,[2,1,2,2,1,1,2,1,2],'ok',U(0));if(on(0))rise(P(0,.6),()=>{pill('3 戶一樣，5 戶不一樣',560,880,J,40);C('滿意',560,206-4,46,J,900)});if(on(1)){nine(1360,520,190,[2,1,2,2,1,2,2,1,2],'sad',U(1));rise(P(1,.6),()=>{pill('2 戶一樣，6 戶不一樣',1360,880,R,40);C('想搬家',1360,202,46,R,900)})}note('空地不算鄰居')});

add('run',()=>{const T=TOWN(),m=T.mid,f=on(1)?Math.min(m,Math.max(0,(K.t-K.c[1]-.4)/1.15)):0,sh=Math.min(f,m);title(on(1)?`第 ${Math.min(m,Math.floor(sh))} 輪`:'開始搬家以前');Z.map(T,sh,TX,TY,TC,{line:P(3)*(1-P(5,0,.3)),mood:f<m?moodAt(T,sh)(.3):null});same(stat(T,sh));
 if(!on(1))rise(P(0),()=>{X('紅框的住戶',PX,640,42,R,{b:800});X('想要搬家',PX,696,42,INK,{b:800})});if(on(2)&&!on(4))rise(P(2),()=>{card(PX-20,600,430,150,'#E3F1EE',J);X('每一戶都滿意，',PX+12,664,42,INK,{b:800});X('沒有人要搬了',PX+12,722,42,INK,{b:800})});if(on(4))big(stat(T,m,'only'),['周圍全是同類的','住戶'],570,Y2,P(4))});

/* one move pushes the next: cat H at (2,1) leaves, cat Q at (3,2) loses a neighbour */
add('chain',()=>{title('一個人搬走之後');const c=132,x0=170,y0=200,w=7,G0=[2,2,0,2,2,0,1,2,2,1,2,1,1,1,0,0,2,1,2,0,0,1,2,1,2,2,1,2,2,1,2,1,1,2,1];
 rr(x0-14,y0-14,w*c+28,5*c+28,20,'#DCE8CC','#A9BE93',5);const hm=1*w+2,qm=2*w+3,t1=1*w+5+0;const dst=5,dq=19,p1=I(1,.2,1.2),p2=I(2,1.2,1.2);
 const tile=(k,i,m,ring,ph,nm)=>{const X0=x0+(i[0]+.5)*c,Y0=y0+(i[1]+.5)*c;rr(X0-c*.44,Y0-c*.44,c*.88,c*.88,c*.18,k===1?'#FBE2BF':'#C6DFEE',ring,9);Z.head(k,X0,Y0+c*.07,c*.0072,m,{ph});if(nm){rr(X0-44,Y0+c*.24,88,38,12,'rgba(34,29,38,.85)');C(nm,X0,Y0+c*.24+29,28,'#FFF',800)}};
 const sadD=on(3);G0.forEach((k,i)=>{if(!k||i===hm||i===qm)return;const dogSad=sadD&&[27].includes(i);tile(k,[i%w,(i/w)|0],dogSad?'sad':'ok',dogSad?'#C22E1E':null,i)});
 const mv=(a,b,p)=>[mix(a%w,b%w,p),mix((a/w)|0,(b/w)|0,p)-Math.sin(Math.PI*p)*.5];tile(1,mv(hm,dst,p1),on(1)&&p1>.9?'ok':'sad',p1<.9?'#C22E1E':J,3,'阿花');const qs=on(1)&&p1>=.9&&p2<.9;tile(1,mv(qm,dq,p2),qs?'sad':'ok',qs?'#C22E1E':p2>.9?J:null,7,'阿虎');
 [['阿花不滿意，搬走了',1],['阿虎少了一個同類，也搬了',2],['新家旁邊的狗開始不滿意',3],['每一步都很合理',4]].forEach(([s,q],i)=>rise(P(q,q===1?.2:0),()=>{const y=300+i*140;circ(1215,y-14,30,i===3?R:Y2);C(i===3?'！':''+(i+1),1215,y+1,38,'#FFF',900);X(s,1265,y,i===3?50:42,i===3?R:INK,{b:800})}))});

const SW=[[0,50],[10,53],[20,57],[25,61],[30,76],[35,78],[40,82],[50,87],[60,95]];
add('steps',()=>{title('願望大一點、小一點');const A=axes(330,220,1130,560,{x:[0,60],y:[40,100],yt:[40,60,80,100],xt:[0,10,20,25,30,40,50,60].map(v=>[v,v+'%']),xl:'每一戶想要的同類比例',p:P(0)});X('最後，鄰居裡同類的比例',330,190,30,GR,{b:700});if(on(1))line(A,SW.slice(0,4),J,I(1,0,1.4),{dots:1});if(on(2)){line(A,SW.slice(3,5),R,I(2,0,.5),{dots:1,w:11});line(A,SW.slice(4),'#B8651B',I(2,.5,1.6),{dots:1})}
 if(on(1))rise(P(1,1.2),()=>C('61%',A.X(25),A.Y(61)+54,38,J,900));if(on(2))rise(P(2,.4),()=>C('76%',A.X(30)-66,A.Y(76)-4,42,R,900));if(on(3))rise(P(3),()=>{card(1500,330,360,300,'#FDEDEA',R);X('八戶鄰居裡',1530,394,38,INK,{b:700});X([['2 戶',J],[' 一樣',INK]],1530,466,46,INK,{b:900});C('變成',1680,522,32,GR,700);X([['3 戶',R],[' 一樣',INK]],1530,590,46,INK,{b:900})});note('18×10 的鎮，每一點是 200 個不同的鎮平均')});

add('high',()=>{const b=on(3),T=b?HIGH2():HIGH(),n=T.snaps.length-1,c=b?3:1,f=on(c)?Math.min(n,Math.max(0,(K.t-K.c[c]-.3)/(b?.45:1.1))):0;title('如果每一戶都要七成');Z.map(T,f,TX,TY,TC,{mood:moodAt(T,f)(.7)});same(stat(T,f),220);big(stat(T,f,'unhappy'),'不滿意的住戶',545,R,on(b?3:2)?P(b?3:2):0);if(on(1))rise(P(1),()=>X(b?'規則：找不到也要搬':'規則：找不到就不搬',PX,870,34,Y2,{b:800}))});

/* the wish goes, the line stays */
add('relax',()=>{const T=TOWN();title('大家都不在意了');Z.map(T,T.mid,TX,TY,TC,{line:P(2)});same(stat(T,T.mid));if(!on(1))rise(P(0),()=>{X([['想要 ',INK],['3 成同類',R]],PX,640,42,INK,{b:800});ln(PX-4,627,PX+300,627,INK,5);X([['現在：',INK],['都可以',J]],PX,712,46,INK,{b:900})});if(on(1)){const d=Math.min(99,Math.floor(L(1,.2,3)*99)+1);rise(P(1),()=>{X(`又過了 ${d} 輪`,PX,650,46,INK,{b:800});X('搬家的：0 戶',PX,720,46,R,{b:900})})}});
add('time',()=>{const E=EASY(),T=LONG(),f=on(1)?200*Math.pow(I(1,.5,8),1.2):0,c=47;title('平常的搬家');[[E,70,'左鎮：完全不在意了',J],[T,1004,'右鎮：還想要 3 成同類',R]].forEach(([q,x,s,col])=>{Z.map(q,f,x,270,c);X(s,x,236,42,col,{b:800});X([['同類的鄰居 ',INK],[Math.round(stat(q,f))+'%',col,900]],x,830,52,INK,{b:700})});if(on(1))pill(`第 ${Math.round(f)} 輪`,960,892,INK,36,U(1));else rise(P(0),()=>pill('每一輪，有 2% 的滿意住戶剛好要搬家',960,892,Y2,38));if(on(3))rise(P(3),()=>{card(380,390,1160,190,'#FFFFFFF7',Y);C([['想要的同類降到 ',INK],['1 成',J],['：大約 59%',INK]],960,466,46,INK,800);C([['還有 ',INK],['2 成',R],['：反而升到 80%',INK]],960,540,46,INK,800)});note('下方大字是這兩個鎮的結果；1 成和 2 成是 200 個鎮平均')});
add('some',()=>{title('有些人想要一點不同');const Q=[[0,76],[10,70],[25,64],[50,57],[75,52],[100,49]];const q=2*0+1;al(1-P(2,0,.4)*.72,()=>{Q.forEach(([a,v],i)=>{const x=250+i*178,p=i===0?P(0):P(1,i*.3),h=(v-40)*13*p;rr(x,790-h,120,h,14,i===0?R:'#4E9C8C');if(p>.5)C(v+'%',x+60,790-h-20,42,i===0?R:J,900);C(a+'%',x+60,840,34,INK,700)});ln(220,790,1290,790,INK,4);C('想要「至少 2 成不一樣」的住戶有多少',755,900,34,GR,700)});
 if(on(0)&&!on(2))rise(P(0),()=>{card(1380,300,460,300,'#FFFFFF',Y);X('其他住戶：',1414,364,38,GR,{b:700});X('都可以',1414,424,48,J,{b:900});X('（沒有人還在',1414,504,38,INK,{b:700});X('要求同類）',1414,556,38,INK,{b:700})});if(on(2))rise(P(2),()=>{card(400,300,1120,330,'#FFFBEF',R);C('但是，如果大家同時還想要 3 成同類',960,374,46,INK,800);C([['找不到合適的地方就不搬：',INK],['73%',R]],960,470,46,INK,800);C([['找不到也要搬：',INK],['57%',J]],960,556,46,INK,800)});note('從分開的鎮開始，200 個鎮平均；長條從 40% 畫起')});

/* friends instead of houses */
const fr=(F,f,x,y,w,h,s)=>{const i=Math.max(0,Math.min(100,Math.floor(f)));Z.friends(F.n,F.E[i],x,y,w,h,{s})};
add('friends',()=>{const F=F0(),f=on(1)?100*I(1,.2,5):0;title('把房子換成朋友');fr(F,f,90,200,1290,680,.5);X('貓跟狗的友情',PX,250,36,GR,{b:700});ln(PX,286,PX+190,286,'rgba(125,78,150,.8)',8);big(stat(F,f),['朋友裡，','跟自己同類的'],400,J,P(0,.5));if(on(1))rise(P(1),()=>X(`過了 ${Math.round(f)} 輪`,PX,720,44,INK,{b:800}))});
add('feed',()=>{const b=on(2),F=b?F8():F5(),c=b?2:1,f=on(c)?100*I(c,.2,4.5):0;title('多了一份推薦名單');fr(F,f,90,200,1290,680,.5);card(PX-20,190,440,176,'#FFFFFF',Y);X('推薦名單',PX+10,244,36,Y2,{b:800});X([['跳過不同類：',INK],[b?'8 成':on(1)?'一半':'？',R,900]],PX+10,310,40,INK,{b:700});big(stat(F,f),['朋友裡，','跟自己同類的'],450,f>50?R:J);if(on(3))rise(P(3),()=>{X('挑的人：',PX,790,42,GR,{b:700});X('0 個',PX+170,790,48,R,{b:900})});note('60 個人、每人平均 6 個朋友；名單規則是假設')});

/* three towns, three reasons */
add('three',()=>{title('三個分得很開的鎮');const q=[[HALF(),1e9,['每一戶要求','一半同類']],[LONG(),1e9,['只要求 3 成，','但是過了很久']],[OFF(),0,['沒有人要求什麼，','是公所分配的']]];q.forEach(([T,f,s],i)=>{const x=90+i*590,c=31.5;rise(P(0,i*.25),()=>{Z.map(T,Math.min(f,T.snaps.length-1),x,260,c);C('第 '+'一二三'[i]+' 個鎮',x+9*c,224,42,INK,800);C('同類 '+Math.round(stat(T,Math.min(f,T.snaps.length-1)))+'%',x+9*c,636,40,GR,800)});if(on(1))rise(P(1,i*.9),()=>{card(x,680,567,170,i===2?'#FDEDEA':'#FFFBEF',i===2?R:Y);C(s[0],x+283,748,44,INK,800);C(s[1],x+283,808,44,i===2?R:INK,800)})})});
add('real',()=>{title('真實的城市');ground(960,892,1600,50);K.obj('house',330,842,1.3);K.obj('house',640,842,1.1);K.obj('house',1290,842,1.1);K.obj('house',1600,842,1.3);ln(965,500,965,880,R,12,[26,18]);Z.body(1,800,890,1.15,{m:'think'});Z.body(2,1130,890,1.15,{m:'think',flip:true,ph:1});
 if(!on(1))[['規定',380],['房價',760],['被拒絕',1160],['自己選的',1560]].forEach(([s,x],i)=>{const p=U(0,.2+i*.35);if(p>0){pill(s,x,330,i===2?R:i===3?J:Y2,46,p);al(cl(p),()=>arrow(x,385,mix(x,965,.55),480,1,'#9AA4B2',6))}});
 if(on(1)&&!on(3)){rise(P(1),()=>{card(200,210,720,190);C('看到一條線，不能馬上說',560,284,42,INK,700);C('「他們討厭對方」',560,350,50,R,900)});if(on(2))rise(P(2),()=>{card(1000,210,720,190);C('也不能馬上說',1360,284,42,INK,700);C('「自然就這樣，沒有人有錯」',1360,350,50,R,900)})}
 if(on(3))['規定怎麼寫？','誰想搬，沒搬成？','大家原本想要什麼？'].forEach((s,i)=>{rise(P(3,i*.7),()=>{card(140+i*560,230,520,140,'#E3F1EE',J);C(s,400+i*560,317,48,INK,900)})})});
add('ball',()=>{title('每一句都是真話');const T=TOWN();al(.5,()=>Z.map(T,T.snaps.length-1,960-9*58,250,58));[['a',230],['c',1690]].forEach(([k,x],i)=>{if(!on(1))who(k,x,890,1.3,{item:i?'blue':'red',arm:'hold',m:i?'doubt':'think',flip:!!i})});if(!on(1))bub(1650,500,'（沒說出來）',{p:U(0,.3),z:38,dx:-60});if(on(1)){const W=[[1,300,400],[2,1610,380],[1,640,330],[2,1290,330],[2,470,720],[1,1450,720]];W.forEach(([k,x,y],i)=>{const p=U(1,i*.25);Z.head(k,x,y+70,.9*p,'ok',{ph:i});bub(x,y+6,'只要 3 成',{p,z:36,c:k===1?CAT:DOG})});rise(P(1,2),()=>{card(560,500,800,130,'#FDEDEA',R);C('加起來：89%',960,588,66,R,900)})}});
add('back',()=>{const T=TOWN(),e=T.snaps.length-1;title('回到那個鎮');Z.map(T,e,TX,TY,TC,{line:P(3)*(1-P(5,0,.3))});if(on(0))rise(P(0),()=>{Z.body(2,1530,890,1.2,{m:'ok',talk:talk(1,6)});Z.body(1,1765,890,1.2,{m:on(2)?'think':'ok',talk:talk(2),flip:true})});
 if(on(5)){let b=-1;const s=T.snaps[e];for(let q=0;q<s.length&&b<0;q++){if(s[q]>=0)continue;const x=q%18,y=(q/18)|0;if(x<3||x>14||y<2||y>7)continue;let a=0,d=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const r=s[q+i+j*18];if(r>=0)T.R[r].k===1?a++:d++}if(a>1&&d>1)b=q}if(b>=0){const x=TX+(b%18+.5)*TC,y=TY+(((b/18)|0)+.5)*TC;circ(x,y,TC*(.62+.06*Math.sin(K.T*4)),'#FFF6C9',Y,8);C('？',x,y+18,50,Y2,900)}}
 if(on(3)&&!on(5))rise(P(3),()=>{card(1420,290,430,180,'#FFFBEF',R);C('沒有人想畫，',1635,362,46,INK,800);C('每個人畫了一段',1635,428,46,R,900)})});
add('end',()=>{title('');C('誰畫的線',960,400,130,'#8A3B2B',900);rise(P(0,.5),()=>{C('模型改自 Thomas Schelling 1971 年的隔離模型',960,520,38,INK,600);C('互動的做法受 Vi Hart、Nicky Case 的《Parable of the Polygons》啟發',960,576,34,GR,500)});Z.body(1,660,880,1.3,{wave:true});Z.body(2,1260,880,1.3,{wave:true,flip:true,ph:1});who('kid',860,885,1.05,{item:'',m:'happy'});cat(1060,885,1.1,{flip:true})});
return S}
if(typeof module!=='undefined')module.exports={makeScenes};
