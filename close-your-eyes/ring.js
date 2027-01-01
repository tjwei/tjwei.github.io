/* Drawing of the circle of players; shared by the story and the playground. */
function makeRing(K,ctx){
const{al,at,rr,circ,pth,cl,out,mix,C,X,R,INK}=K,BK='#3A2B2A',Z={};
Z.CAST=['a','c','e','tel','d','f','pas','b','trav','gran','rec','off'];const MORE=['king','det','chief','kid'];
Z.kind=i=>i<12?Z.CAST[i]:i<16?MORE[i-12]:Z.CAST[(i*5)%12];
Z.ears=(x,y,s,a=1)=>al(a,()=>at(x,y,s,()=>{pth('M-50 -18L-58 -92L-12 -52Z','#6B7385',BK,4);pth('M50 -18L58 -92L12 -52Z','#6B7385',BK,4);pth('M-44 -34L-48 -72L-24 -50Z','#E9B7AE');pth('M44 -34L48 -72L24 -50Z','#E9B7AE')}));
// night field, moon and fire. n = 0 day .. 1 night
Z.field=(n,o={})=>{const M=(a,b)=>{const h=q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16)),A=h(a),B=h(b);return`rgb(${A.map((v,i)=>Math.round(mix(v,B[i],n))).join()})`},W=o.w||2720,H=o.h||1400,x0=o.x??-400,y0=o.y??-100;
 const g=ctx.createLinearGradient(0,y0,0,y0+H*.65);g.addColorStop(0,M('#CFE7EE','#171F3B'));g.addColorStop(1,M('#F4F1DF','#3B4672'));ctx.fillStyle=g;ctx.fillRect(x0,y0,W,H);
 al(n,()=>{for(let i=0;i<36;i++)circ(x0+((i*397)%W),y0+((i*211)%(H*.5)),2+(i%3)*.7,'rgba(255,246,214,'+(.45+.35*Math.sin(K.T*2+i))+')')});if(!o.plain){al(n,()=>{circ(1720,120,56,'#FFF1C4');circ(1744,106,48,'#232C4E')});al(1-n,()=>circ(1720,120,56,'#FFD978'));ctx.fillStyle=M('#CFE0B8','#2C3A55');ctx.beginPath();ctx.moveTo(-400,400);ctx.quadraticCurveTo(500,330,1300,390);ctx.quadraticCurveTo(1800,420,2320,370);ctx.lineTo(2320,1400);ctx.lineTo(-400,1400);ctx.fill()}};
Z.fire=(x,y,s,a=1)=>al(a,()=>at(x,y,s,()=>{circ(0,-20,150+6*Math.sin(K.T*7),'rgba(255,190,90,.16)');const f=Math.sin(K.T*9)*6;pth('M-52 26L52 4M-52 4L52 26',null,'#7A4A21',17);ctx.beginPath();ctx.moveTo(-36,10);ctx.quadraticCurveTo(-46,-40,-8+f,-96);ctx.quadraticCurveTo(0,-62,18,-74+f);ctx.quadraticCurveTo(50,-30,34,10);ctx.closePath();ctx.fillStyle='#F08A2E';ctx.fill();ctx.beginPath();ctx.ellipse(0,-10,19,27+f*.6,0,0,7);ctx.fillStyle='#FFD45E';ctx.fill()}));
Z.pos=(i,n,x,y,rx,ry)=>{const a=-Math.PI/2+6.28319*(i+.5)/n;return[x+Math.cos(a)*rx,y+Math.sin(a)*ry]};
/* o: n, x,y,rx,ry, s scale; fn(i) -> {gone:0..1, wolf:0..1 (ears), m mood, tag, tagc, ring, eyes:'shut', a} */
Z.ring=(o,fn)=>{const P=[];for(let i=0;i<o.n;i++)P.push(Z.pos(i,o.n,o.x,o.y,o.rx,o.ry));const late=[];P.map((p,i)=>i).sort((a,b)=>P[a][1]-P[b][1]).forEach(i=>{const[q,w]=P[i],f=fn(i)||{},s=o.s,g=f.gone||0;al((f.a??1)*(1-.72*g),()=>{const Y=w+g*18*s;circ(q,Y+4*s,62*s,g>.5?'#9AA0AD':f.wolf>.5?'#F3CFC6':'#FFF8E6',f.ring||(f.wolf>.5?R:'#C9AE74'),(f.ring?9:5)*Math.max(.55,s));if(f.wolf)Z.ears(q,Y-4*s,s*.92,f.wolf);K.head(Z.kind(i),q,Y,s*.92,g>.5?'worry':f.m||'neutral');if(f.shut&&g<.5){at(q,Y,s*.92,()=>{for(const e of[-14,14]){circ(e,-2,10,'#F6D2B3');pth(`M${e-9} -2q9 8 18 0`,null,BK,4)}})}});
 if(f.tag)late.push(()=>al(f.a??1,()=>{const z=Math.max(17,30*s),W=K.M(f.tag,z,800)+z;rr(q-W/2,w+46*s,W,z*1.5,z*.5,f.tagc||INK);C(f.tag,q,w+46*s+z*1.08,z,'#FFF',800)}))});late.forEach(f=>f());return P};
Z.arrow=(a,b,p,c,w=6,gap=62)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=[(b[0]-a[0])/d,(b[1]-a[1])/d];K.arrow(a[0]+u[0]*gap,a[1]+u[1]*gap,b[0]-u[0]*(gap+4),b[1]-u[1]*(gap+4),p,c,w)};
return Z}
if(typeof module!=='undefined')module.exports={makeRing};
