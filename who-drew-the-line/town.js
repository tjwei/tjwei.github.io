/* Drawing of residents, the town and the circle of friends; shared by the story and the playground. */
function makeTown(K,ctx){
const{al,at,rr,circ,ln,pth,cl,io,mix}=K,CAT='#E58A2B',DOG='#3A7CA8',BK='#3A2B2A',N={1:CAT,2:DOG};const Z={CAT,DOG,N};
// a resident's head, about 100 units wide; mood: ok, sad, think, shock
Z.head=(k,x,y,s,m='ok',o={})=>at(x,y,s,()=>{const cat=k===1,c=N[k],d=cat?'#C46E17':'#285F85';
 if(cat){pth('M-44 -14L-42 -58L-10 -38Z',c,BK,4);pth('M44 -14L42 -58L10 -38Z',c,BK,4);pth('M-36 -28L-35 -46L-21 -38Z','#FFD9B0');pth('M36 -28L35 -46L21 -38Z','#FFD9B0')}
 circ(0,0,46,c,BK,4);
 if(!cat){pth('M-34 -32Q-66 -34 -60 14Q-54 32 -42 18Q-40 -8 -26 -28Z',d,BK,4);pth('M34 -32Q66 -34 60 14Q54 32 42 18Q40 -8 26 -28Z',d,BK,4)}else pth('M0 -42v14M-13 -39v10M13 -39v10',null,d,5);
 ctx.beginPath();ctx.ellipse(0,17,25,18,0,0,7);ctx.fillStyle='#FFF4E2';ctx.fill();
 const bl=!o.still&&(K.T+(o.ph||0))%3.9<.13;if(bl)pth('M-24 -5h14M10 -5h14',null,BK,4);else if(m==='shock'){for(const e of[-17,17])circ(e,-6,10,'#FFF',BK,3),circ(e,-6,4,BK)}else for(const e of[-17,17]){const u=m==='think'?-3:0;circ(e,-6+u,6.5,BK);circ(e+2,-8+u,2.2,'#FFF')}
 pth('M-7 8Q0 4 7 8Q4 16 0 16Q-4 16 -7 8Z',BK);if(o.talk){ctx.beginPath();ctx.ellipse(0,25,7,2+7*Math.abs(Math.sin(K.T*11)),0,0,7);ctx.fillStyle='#8C2F2B';ctx.fill()}else pth(m==='sad'||m==='shock'?'M-10 29Q0 20 10 29':'M-11 21Q0 31 11 21',null,BK,3.5);
 if(cat)pth('M-28 12l-22 -4M-28 20l-22 4M28 12l22 -4M28 20l22 4',null,BK,2.5);if(m==='sad')pth('M-26 -22l14 5M26 -22l-14 5',null,BK,4)});
Z.body=(k,x,y,s,o={})=>at(x,y-(o.walk?Math.abs(Math.sin(K.T*10+(o.ph||0)))*9:0),[o.flip?-s:s,s*(1+.008*Math.sin(K.T*2.2+(o.ph||0)))],()=>{ctx.fillStyle='rgba(27,36,51,.10)';ctx.beginPath();ctx.ellipse(0,0,66,9,0,0,7);ctx.fill();const c=N[k],cl_=o.robe||(k===1?'#7B9E5A':'#C9607A');
 if(k===1)pth('M44 -24Q96 -30 84 -84',null,c,15);else pth('M46 -32Q78 -46 76 -72',null,c,17);rr(-34,-14,26,14,6,c,BK,3);rr(8,-14,26,14,6,c,BK,3);pth('M-32 -116Q-54 -60 -52 -12Q0 2 52 -12Q54 -60 32 -116Z',cl_,BK,4);pth('M-50 -30Q0 -18 50 -30',null,'#FFF4E2',8);const w=o.wave?Math.sin(K.T*8)*12:0;
 pth('M-36 -94Q-62 -76 -56 -50',null,BK,24);pth('M-36 -94Q-62 -76 -56 -50',null,c,17);ctx.beginPath();ctx.moveTo(36,-94);if(o.wave)ctx.quadraticCurveTo(74,-98,76+w,-136);else ctx.quadraticCurveTo(62,-76,56,-50);ctx.lineCap='round';ctx.strokeStyle=BK;ctx.lineWidth=24;ctx.stroke();ctx.strokeStyle=c;ctx.lineWidth=17;ctx.stroke();Z.head(k,0,-150,1.12,o.m,o)});
/* the town. T = {w,h,R,snaps}; f = float round. o: x,y,c (cell), mood (show who is unhappy, as function(cell)->bool), line (0..1 border), hi */
Z.map=(T,f,x,y,c,o={})=>{const{w,h,R,snaps}=T,n=snaps.length-1,i=Math.max(0,Math.min(n,Math.floor(f))),p=i===n?0:io(f-i),A=snaps[i],B=snaps[Math.min(n,i+1)];
 rr(x-12,y-12,w*c+24,h*c+24,18,'#DCE8CC','#A9BE93',4);ctx.fillStyle='#CFDEBB';for(let q=0;q<w*h;q++)if((q%w+((q/w)|0))%2)ctx.fillRect(x+q%w*c,y+((q/w)|0)*c,c,c);
 const pos=Z._p&&Z._p.length===R.length?Z._p:(Z._p=new Int16Array(R.length));if(p>0){pos.fill(-1);for(let q=0;q<B.length;q++)if(B[q]>=0)pos[B[q]]=q}
 const late=[];const one=(r,X,Y,s,sad)=>{const k=R[r].k,g=c*.05;if(c<15){ctx.fillStyle=N[k];ctx.fillRect(X+g,Y+g,c-2*g,c-2*g);return}rr(X+g,Y+g,c-2*g,c-2*g,c*.2,k===1?'#FBE2BF':'#C6DFEE',sad?'#C22E1E':null,c*.07);Z.head(k,X+c/2,Y+c*.56,c*.0074*s,sad?'sad':'ok',{ph:r*.7,still:c<50})};
 for(let q=0;q<A.length;q++){const r=A[q];if(r<0)continue;const X=x+q%w*c,Y=y+((q/w)|0)*c;if(p>0&&pos[r]!==q){const z=pos[r];late.push([r,mix(X,x+z%w*c,p),mix(Y,y+((z/w)|0)*c,p)-Math.sin(Math.PI*p)*c*.5]);continue}one(r,X,Y,1,o.mood&&p===0&&o.mood(q))}
 if(o.line>0){const S=p>.5?B:A,k=q=>S[q]<0?0:R[S[q]].k;al(o.line,()=>{ctx.beginPath();for(let q=0;q<S.length;q++){const X=q%w,Y=(q/w)|0;if(X<w-1&&k(q)&&k(q+1)&&k(q)!==k(q+1)){ctx.moveTo(x+(X+1)*c,y+Y*c+2);ctx.lineTo(x+(X+1)*c,y+(Y+1)*c-2)}if(Y<h-1&&k(q)&&k(q+w)&&k(q)!==k(q+w)){ctx.moveTo(x+X*c+2,y+(Y+1)*c);ctx.lineTo(x+(X+1)*c-2,y+(Y+1)*c)}}ctx.strokeStyle='#C22E1E';ctx.lineWidth=Math.max(3,c*.12);ctx.lineCap='round';ctx.stroke()})}
 for(const[r,X,Y]of late)one(r,X,Y,1.25,false)};
/* friends: cats in the left ring, dogs in the right ring, so that cross friendships are the lines in the middle */
Z.fpos=(i,n,x,y,w,h)=>{const d=i%2,j=i>>1,m=Math.ceil(n/2),r=Math.sqrt((j+.5)/m),a=j*2.39996;return[x+w*(d?.77:.23)+Math.cos(a)*r*w*.2,y+h/2+Math.sin(a)*r*h*.46]};
Z.friends=(n,E,x,y,w,h,o={})=>{const P=[...Array(n).keys()].map(i=>Z.fpos(i,n,x,y,w,h));for(const pass of[0,1]){ctx.beginPath();for(const[a,b]of E)if((a%2!==b%2)==pass){ctx.moveTo(...P[a]);ctx.lineTo(...P[b])}ctx.strokeStyle=pass?'rgba(125,78,150,.62)':'rgba(120,125,135,.32)';ctx.lineWidth=(o.lw||4)*(pass?1:.7);ctx.stroke()}P.forEach((q,i)=>Z.head(i%2?2:1,q[0],q[1],o.s||.46,'ok',{still:true}))};
return Z}
if(typeof module!=='undefined')module.exports={makeTown};
