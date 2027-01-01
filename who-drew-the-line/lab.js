/* The playground: the same town and the same friends as in the story, with every setting open. It sits in a dialog over the story. */
function makeLab(root,api){
const D={mode:'town',want:30,picky:100,max:100,drift:0,cats:50,empty:12,start:'mixed',anywhere:0,hide:0,churn:10};
const UI={town:[['want','至少要多少同類鄰居',0,100,5,v=>v+'%'],['picky','有多少住戶在意這件事',0,100,5,v=>v+'%'],['max','最多接受多少同類鄰居',20,100,5,v=>v===100?'不限':v+'%'],['drift','每一輪，因為別的事搬家的',0,10,1,v=>v+'%'],null,['cats','貓占多少',10,90,5,v=>v+'%'],['empty','空地',4,50,2,v=>v+'%']],
 friends:[['want','至少要多少同類朋友',0,100,5,v=>v+'%'],['hide','名單跳過多少不同類的',0,100,5,v=>v+'%'],['churn','每一輪，換掉一個朋友的人',0,50,5,v=>v+'%']]};
const $=q=>root.querySelector(q),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const cv=$('#lc'),cx=cv.getContext('2d'),K=makeKit(cx,Path2D,ART),Z=makeTown(K,cx),gv=$('#lg'),gx=gv.getContext('2d');
let S={...D},V,seed=1,run=false,f=0,snaps=[],hist=[],job=0,still=false;
const town=()=>S.mode==='town',pars=()=>town()?{want:S.want/100,picky:S.picky/100,max:S.max/100,drift:S.drift/100,anywhere:!!S.anywhere}:{want:S.want/100,hide:S.hide/100,churn:S.churn/100};
function build(s){if(!town())return makeFriends({...pars(),seed:s});const o={cats:S.cats/100,empty:S.empty/100,seed:s};if(S.start==='grown'){const v=makeVillage(o);v.run(60);v.set(pars());v.round=0;return v}return makeVillage({...o,...pars(),start:S.start})}
function reset(keep){if(!keep)seed=1+Math.floor(Math.random()*1e6);V=build(seed);f=0;still=false;hist=[V.stats()];snaps=town()?[V.snap()]:[V.edges()];avg('');show()}
function step(){const m=V.step();snaps=town()?[snaps[snaps.length-1],V.snap()]:[V.edges()];f=town()?0:1;hist.push(V.stats());still=town()&&!m.length&&!V.p.drift;if(still)play(false);show()}
function play(v){run=v;if(v&&still)still=false;$('#lplay').textContent=v?'暫停':'開始'}
const pc=v=>Math.round(v*100)+'%';
function show(){const s=hist[hist.length-1];$('#lsame').textContent=pc(s.same);$('#lonly').textContent=pc(s.only);$('#lun').textContent=pc(s.unhappy);$('#lround').textContent=hist.length-1;
 $('#lmsg').textContent=town()&&S.want>S.max?'最少比最多還高，沒有人會滿意。':still?(s.unhappy>0?'沒有人搬得動了：還有人不滿意，可是找不到合適的空地。':'停下來了：每一戶都滿意，沒有人要搬。'):'';graph()}
function graph(){const w=gv.width,h=gv.height,n=Math.max(20,hist.length-1);gx.clearRect(0,0,w,h);gx.font='600 20px "Noto Sans TC",sans-serif';gx.lineWidth=2;for(const v of[0,.5,1]){const y=h-16-v*(h-34);gx.strokeStyle='#ffffff2b';gx.beginPath();gx.moveTo(64,y);gx.lineTo(w-8,y);gx.stroke();gx.fillStyle='#CFC4D2';gx.textAlign='right';gx.fillText(pc(v),56,y+7)}
 for(const[k,c]of[['unhappy','#F08A78'],['same','#7FD1BD']]){gx.beginPath();hist.forEach((s,i)=>gx.lineTo(64+(w-76)*i/n,h-16-s[k]*(h-34)));gx.strokeStyle=c;gx.lineWidth=5;gx.lineJoin='round';gx.stroke();const s=hist[hist.length-1];gx.beginPath();gx.arc(64+(w-76)*(hist.length-1)/n,h-16-s[k]*(h-34),7,0,7);gx.fillStyle=c;gx.fill()}}
function avg(t){job++;$('#lavg').textContent=t}
function many(){const me=++job,N=30,T=town()&&!S.drift?60:100,r=[];const go=()=>{if(me!==job)return;const t=performance.now();while(r.length<N&&performance.now()-t<30){const v=build(r.length+1);v.run(T);r.push(v.stats())}if(r.length<N){$('#lavg').textContent=`跑了 ${r.length} 個……`;return setTimeout(go,0)}const q=r.map(s=>s.same).sort((a,b)=>a-b),m=k=>r.reduce((a,s)=>a+s[k],0)/N;$('#lavg').textContent=`${N} 個${town()?'鎮':'朋友圈'}，各跑${town()&&!S.drift?'到停':' 100 輪'}：同類平均 ${pc(m('same'))}（${pc(q[0])} 到 ${pc(q[N-1])}），不滿意 ${pc(m('unhappy'))}`};go()}
// settings of wishes apply at once to the town as it stands; the others need a new town
const live={want:1,picky:1,max:1,drift:1,anywhere:1,hide:1,churn:1};
function change(k,v){S[k]=v;if(live[k]){avg('');still=false;const q=pars();V.set({[k]:q[k]});hist[hist.length-1]=V.stats();show()}else reset(true);link()}
function slider([k,name,a,b,st,fm]){const l=el('label','lrow'),t=el('span','',name),o=el('output','',fm(S[k])),i=el('input');i.type='range';i.min=a;i.max=b;i.step=st;i.value=S[k];i.oninput=()=>{o.textContent=fm(+i.value);change(k,+i.value)};l.append(t,o,i);return l}
function choice(k,name,opts){const l=el('label','lrow'),s=el('select');for(const[v,t]of opts){const o=el('option','',t);o.value=v;s.append(o)}s.value=S[k];s.onchange=()=>change(k,k==='anywhere'?+s.value:s.value);l.append(el('span','',name),s);return l}
function panel(){const p=$('#lset'),q=UI[S.mode],i=q.indexOf(null),A=i<0?q:q.slice(0,i),B=i<0?[]:q.slice(i+1);p.replaceChildren(el('h3','','大家的想法（可以邊跑邊改）'),...A.map(slider));if(town())p.append(choice('anywhere','找不到合適的空地時',[[0,'先不搬'],[1,'隨便找一塊搬']]),el('h3','','鎮的樣子（改了會重來）'),choice('start','一開始',[['mixed','混著住'],['grown','已經分成一塊一塊'],['assigned','公所分好區']]),...B.map(slider));
 for(const b of root.querySelectorAll('[data-m]'))b.setAttribute('aria-pressed',b.dataset.m===S.mode);$('#lonlyt').textContent=town()?'周圍全是同類':'朋友全是同類'}
const link=()=>{const q=Object.keys(D).filter(k=>S[k]!==D[k]).map(k=>k+'='+S[k]);const h='#lab'+(q.length?'&'+q.join('&'):'');$('#lopen').href=h;return h};
const set=o=>{S={...D,...o};play(false);panel();reset();link()};
$('#lplay').onclick=()=>play(!run);$('#lstep').onclick=()=>{play(false);step()};$('#lfast').onclick=()=>{play(false);for(let i=0;i<50&&!(still&&i);i++)step();f=1};$('#lnew').onclick=()=>{play(false);reset()};$('#lmany').onclick=many;$('#ldef').onclick=()=>set(S.mode==='friends'?{mode:'friends',want:0}:{});
for(const b of root.querySelectorAll('[data-m]'))b.onclick=()=>set(b.dataset.m==='friends'?{mode:'friends',want:0}:{});
if(window.top!==window.self)$('#lopen').hidden=true;
let drawn='';
const mood=()=>{const w=V.p.w,s=snaps[snaps.length-1];return q=>s[q]>=0&&!V.ok(q,V.R[s[q]])};
function tick(d){K.T+=d;if(run||f<1&&town()&&snaps.length>1){f+=d/(town()?.55:.16);if(f>=1){if(run)step();else f=1}}
 cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1;cx.clearRect(0,0,cv.width,cv.height);if(town())Z.map({w:V.p.w,h:V.p.h,R:V.R,snaps},snaps.length>1?Math.min(1,f):0,14,14,70,{mood:mood()});else{cx.fillStyle='#FBF7EC';cx.beginPath();cx.roundRect(0,0,cv.width,cv.height,18);cx.fill();Z.friends(V.N,snaps[0],20,20,cv.width-40,cv.height-40,{s:.52})}}
function fromHash(h){const o={};for(const p of h.replace(/^#lab&?/,'').split('&')){const[k,v]=p.split('=');if(k==='mode'){if(v==='friends')o.mode=v}else if(k==='start'){if(['grown','assigned'].includes(v))o.start=v}else if(k in D&&v!==''&&isFinite(v))o[k]=Math.max(0,Math.min(100,+v))}return o}
return{set,tick,fromHash,state:()=>S,get V(){return V}}}
