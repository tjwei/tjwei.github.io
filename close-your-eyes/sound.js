/* All music and sounds are synthesised here from scores written for this story; nothing is sampled. */
const SOUND=(()=>{const SR=32000,TAU=Math.PI*2;let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/1073741823.5-1};
const buf=s=>new Float32Array(Math.round(s*SR));
// plucked string, in the manner of a guzheng
function pluck(f,d,bright=.5){const n=Math.round(d*SR),o=new Float32Array(n),p=SR/f,N=Math.floor(p),fr=p-N,b=new Float32Array(N+2);let lp=0;for(let i=0;i<N+2;i++){lp+=(rnd()-lp)*(.25+bright*.7);b[i]=lp}let i0=0,prev=0;const g=Math.pow(.001,1/(f*(.9+2.2*Math.min(1,220/f))*1.0));for(let i=0;i<n;i++){const j=(i0+1)%(N+1),v=b[i0]*(1-fr)+b[j]*fr;o[i]=v;b[i0]=(v*.5+prev*.5)*g*.9995;prev=v;i0=j}const e=Math.min(n,400);for(let i=0;i<e;i++)o[n-1-i]*=i/e;return o}
// bamboo flute
function flute(f,d){const n=Math.round((d+.18)*SR),o=new Float32Array(n);let ph=0,br=0;for(let i=0;i<n;i++){const t=i/SR,a=Math.min(1,t/.07)*Math.min(1,(d+.18-t)/.18),v=1+.006*Math.sin(TAU*5.1*t)*Math.min(1,Math.max(0,t-.18)*3);ph+=TAU*f*v/SR;br+=(rnd()-br)*.35;o[i]=a*(Math.sin(ph)*.72+Math.sin(2*ph)*.17+Math.sin(3*ph)*.07+br*.045)}return o}
function drum(f=70,d=.5){const n=Math.round(d*SR),o=new Float32Array(n);let ph=0;for(let i=0;i<n;i++){const t=i/SR;ph+=TAU*(f+f*1.3*Math.exp(-t*28))/SR;o[i]=Math.sin(ph)*Math.exp(-t*7.5)+rnd()*.18*Math.exp(-t*70)}return o}
function wood(f=900){const n=Math.round(.12*SR),o=new Float32Array(n);for(let i=0;i<n;i++){const t=i/SR;o[i]=(Math.sin(TAU*f*t)+.5*Math.sin(TAU*f*2.42*t))*Math.exp(-t*46)*.6}return o}
const DEG={1:0,2:2,3:4,4:5,5:7,6:9,7:11},mid=(key,d,o)=>440*Math.pow(2,(key+DEG[d]+12*o-69)/12);
// score: "5 6 1' 2' | 3':2 . 6,": degree, ' up or , down an octave, :beats
const notes=s=>{let b=0;const o=[];for(const k of s.replace(/\|/g,' ').trim().split(/\s+/)){const m=/^([1-7.])('*)(,*)(?::([\d.]+))?$/.exec(k),l=+(m[4]||1);if(m[1]!=='.')o.push([b,+m[1],m[2].length-m[3].length,l]);b+=l}return{o,b}};
const put=(L,x,t,g)=>{let k=Math.round(t*SR);const n=L.length;for(let i=0;i<x.length;i++)L[(k+i)%n]+=x[i]*g};
function room(L,mixv=.3){const n=L.length,w=new Float32Array(n);for(const[d,g]of[[.0297,.78],[.0371,.76],[.0411,.74],[.0437,.72]]){const D=Math.round(d*SR),c=new Float32Array(n);let lp=0;for(let r=0;r<2;r++)for(let i=0;i<n;i++){const v=L[i]+lp0(c,i-D,n)*g;lp+=(v-lp)*.45;c[i]=lp}for(let i=0;i<n;i++)w[i]+=c[i]*.25}for(let i=0;i<n;i++)L[i]=L[i]*(1-mixv*.3)+w[i]*mixv;return L}
const lp0=(c,i,n)=>c[i<0?i+n:i];
function norm(L,r){let s=0,m=0;for(const v of L){s+=v*v;m=Math.max(m,Math.abs(v))}const g=Math.min(r/Math.sqrt(s/L.length),.92/m);for(let i=0;i<L.length;i++)L[i]*=g;return L}
const CH={1:[1,5,3],6:[6,3,1],2:[2,6,5],5:[5,2,6],3:[3,6,5]};
const SONG={
 island:{key:67,bpm:96,mel:"3:1.5 5:.5 6 5 | 3:3 . | 2:1.5 3:.5 5 3 | 2:3 . | 1:1.5 2:.5 3 5 | 6:2 5:2 | 3 2 1 2 | 1:3 . | 6:1.5 1':.5 6 5 | 6:3 . | 5:1.5 6:.5 5 3 | 5:3 . | 3:1.5 5:.5 3 2 | 1 2 3 5 | 2 3 2 6, | 1:3 .",ch:[1,6,2,5,1,6,2,1,6,6,1,5,3,1,5,1],lead:'pluck',beat:0},
 market:{key:62,bpm:112,mel:"5 6 1' 2' | 3':2 2' 1' | 6 1' 5 3 | 5:3 . | 5 6 1' 2' | 3' 5' 3' 2' | 1' 6 2' 3' | 2':3 . | 3' 3' 2' 1' | 2':2 6:2 | 1' 1' 6 5 | 6:3 . | 3 5 6 1' | 2' 3' 2' 1' | 6 5 6 2' | 1':3 .",ch:[1,1,6,5,1,1,6,5,1,2,6,6,3,2,5,1],lead:'pluck',beat:1},
 think:{key:60,bpm:84,mel:"3:1.5 5:.5 6:2 | 5:3 . | 2:1.5 3:.5 5:2 | 3:3 . | 6,:1.5 1:.5 2:2 | 3:2 5:2 | 2:1.5 3:.5 2 1 | 6,:3 . | 5:1.5 6:.5 1':2 | 6:3 . | 3:1.5 5:.5 6 5 | 3:3 . | 2 3 5 3 | 2:2 1:2 | 6, 1 2 3 | 1:3 .",ch:[6,6,2,3,6,1,2,6,1,6,3,3,2,5,6,1],lead:'pluck',beat:0},
 tension:{key:57,bpm:76,mel:"6,:3 1 | 2:4 | 3:2 2 1 | 6,:4 | 1:3 2 | 3:2 5:2 | 3 2 1 2 | 6,:4 | 6:3 5 | 3:4 | 5:2 3 2 | 3:4 | 2:2 1:2 | 6, 1 2:2 | 1 6, 5,:2 | 6,:4",ch:[6,2,6,6,6,3,2,6,6,3,5,3,2,6,5,6],lead:'flute',beat:2},
 warm:{key:65,bpm:80,mel:"5,:1 1 2 3 | 5:3 3 | 2:2 3 1 | 2:3 . | 5,:1 1 2 3 | 6:3 5 | 3:2 2 1 | 1:3 . | 6:2 5 6 | 1':3 6 | 5:2 3 5 | 2:3 . | 3:2 5 6 | 5 3 2:2 | 1 2 6, 2 | 1:3 .",ch:[1,1,2,5,1,6,3,1,6,6,1,5,3,1,5,1],lead:'flute',beat:0}};
function song(name){sd=name.length*97+3;const s=SONG[name],spb=60/s.bpm,{o,b}=notes(s.mel);if(b!==s.ch.length*4)throw Error(name+' '+b);const L=buf(b*spb);
 for(const[t,d,oc,l]of o){const f=mid(s.key+(s.lead==='flute'?12:12),d,oc);if(s.lead==='flute')put(L,flute(f,l*spb*.94),t*spb,.26);else{put(L,pluck(f,Math.min(2.6,l*spb+1),.55),t*spb,.9);if(l>=2){put(L,pluck(f*2,1.2,.4),(t+.5)*spb,.22)}}}
 s.ch.forEach((c,i)=>{const[a,q,r]=CH[c],T=i*4,low=mid(s.key-12,a,a>4?-1:0);put(L,pluck(low,3,.25),T*spb,.85);const pat=s.beat===1?[[1,q,0],[2,r,1],[2.5,a,a>4?0:1],[3,q,0]]:s.beat===2?[[2,q,-1]]:[[.5,q,0],[1,r,0],[1.5,a,a>4?0:1],[2.5,q,0],[3,r,0]];for(const[p,d,oc]of pat)put(L,pluck(mid(s.key,d,oc-(s.key>62?1:0)),1.8,.3),(T+p)*spb,.38);
  if(s.beat===1){put(L,drum(82,.3),T*spb,.35);put(L,drum(82,.3),(T+2)*spb,.22);for(const p of[1,3,3.5])put(L,wood(1050),(T+p)*spb,.16)}if(s.beat===2){put(L,drum(52,.8),T*spb,.8);put(L,drum(52,.8),(T+.5)*spb,.4);if(i%2)put(L,drum(60,.6),(T+3)*spb,.35)}if(s.beat===0&&i%2===1)put(L,wood(780),(T+3)*spb,.07)});
 return norm(room(L,s.lead==='flute'?.42:.3),.085)}
const env=(d,f)=>{const o=buf(d);for(let i=0;i<o.length;i++)o[i]=f(i/SR,i);return o},seq=(...a)=>{let m=0;for(const[t,x]of a)m=Math.max(m,t*SR+x.length);const o=new Float32Array(Math.ceil(m));for(const[t,x,g=1]of a)for(let i=0,k=Math.round(t*SR);i<x.length;i++)o[k+i]+=x[i]*g;return o};
const sweep=(d,a,b,w=.5)=>{let p=0;return env(d,t=>{p+=TAU*(a+(b-a)*t/d)/SR;return Math.sin(p)*Math.sin(Math.PI*Math.min(1,t/d))*w})};
const FX={
 wave:()=>{let l=0;return env(2.2,t=>{const a=.02+.16*Math.sin(Math.PI*t/2.2);l+=(rnd()-l)*a;return l*Math.pow(Math.sin(Math.PI*t/2.2),1.5)*1.6})},
 click:()=>wood(1250),pick:()=>seq([0,pluck(784,.7,.6)],[.09,pluck(1175,.9,.6)]),pop:()=>sweep(.11,420,880,.6),tok:()=>seq([0,wood(620)],[.13,wood(760)]),thud:()=>seq([0,drum(95,.35)],[0,wood(300),.5]),
 run:()=>seq(...[0,.13,.26,.39,.52,.65].map((t,i)=>[t,drum(130+i%2*25,.12),.5])),whoosh:()=>{let l=0;return env(.5,t=>{const a=.04+.3*Math.sin(Math.PI*t/.5);l+=(rnd()-l)*a;return l*Math.sin(Math.PI*t/.5)*1.3})},
 chime:()=>seq([0,pluck(1047,1.4,.7)],[.1,pluck(1319,1.4,.7)],[.2,pluck(1568,1.8,.7)]),up:()=>seq(...[523,587,659,784,880,1047].map((f,i)=>[i*.07,pluck(f,1,.6),.8])),down:()=>seq(...[523,440,392,294].map((f,i)=>[i*.13,pluck(f,1.1,.35)])),
 gong:()=>env(2.6,t=>(Math.sin(TAU*146*t)+.7*Math.sin(TAU*219.5*t+1)+.5*Math.sin(TAU*311*t)+.35*Math.sin(TAU*452*t)*Math.exp(-t*3))*Math.exp(-t*1.7)*Math.min(1,t*120)*.4),
 growl:()=>{let l=0;return env(1.1,t=>{l+=(rnd()-l)*.12;const a=Math.sin(Math.PI*Math.min(1,t/1.1));return a*(Math.sin(TAU*(62+14*Math.sin(t*5))*t)*.5+l*1.4)*(.6+.4*Math.sin(TAU*27*t))})},
 rumble:()=>{let l=0;return env(1.3,t=>{l+=(rnd()-l)*.05;return l*2.6*Math.sin(Math.PI*t/1.3)*(.7+.3*Math.sin(TAU*13*t))})},
 meow:()=>{let p=0;return env(.62,t=>{const u=t/.62,f=u<.3?560+u*900:830-(u-.3)*520;p+=TAU*f/SR;const o=.25+.75*Math.sin(Math.PI*Math.min(1,u*1.05)),a=Math.min(1,t*25)*Math.pow(Math.max(0,1-u),.6);return a*(Math.sin(p)*.5+Math.sin(2*p)*.34*o+Math.sin(3*p)*.26*o*o+Math.sin(4*p)*.1*o)*.7})}};
const blip=f=>env(.045,t=>Math.sin(TAU*f*t)*Math.sin(Math.PI*t/.045)*.5+Math.sin(TAU*f*2*t)*Math.sin(Math.PI*t/.045)*.12);
const BL={M:392,G:660,n:300,x:494};
const fx=n=>{sd=n.length*31+5;const x=n.startsWith('blip')?blip(BL[n.slice(5)]):FX[n]();let m=0;for(const v of x)m=Math.max(m,Math.abs(v));const g=({wave:.3,click:.10,pop:.2,tok:.2,gong:.34,growl:.32,meow:.28,rumble:.34,thud:.34,run:.26,whoosh:.2}[n]||(n.startsWith('blip')?.055:.24))/m;for(let i=0;i<x.length;i++)x[i]*=g;return x};
return{SR,song,fx,names:Object.keys(SONG),fxNames:[...Object.keys(FX),'blip_M','blip_G','blip_n','blip_x'],blipOf:sp=>'blip_'+(sp==='M'||sp==='G'?sp:sp?'x':'n')}})();
if(typeof module!=='undefined')module.exports={SOUND};
