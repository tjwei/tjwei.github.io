/* Shared parts of the playground: tabs, sliders, menus, buttons, results, and settings in the address. */
function makeLabKit(root,modes,D){
const $=q=>root.querySelector(q),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},U={$,el,S:{...D},runs:[],job:0};
U.slider=(k,name,a,b,st,fm,on)=>{const l=el('label','lrow'),o=el('output','',fm(U.S[k])),i=el('input');i.type='range';i.min=a;i.max=b;i.step=st;i.value=U.S[k];i.oninput=()=>{o.textContent=fm(+i.value)};i.onchange=()=>{U.S[k]=+i.value;on(k)};l.append(el('span','',name),o,i);return l};
U.choice=(k,name,opts,on)=>{const l=el('label','lrow'),s=el('select');for(const[v,t]of opts){const o=el('option','',t);o.value=v;s.append(o)}s.value=U.S[k];s.onchange=()=>{U.S[k]=typeof D[k]==='number'?+s.value:s.value;on(k)};l.append(el('span','',name),s);return l};
U.head=t=>el('h3','',t);
U.nums=a=>$('#lnum').replaceChildren(...a.map(([v,t,c])=>{const d=el('div',c||'');d.append(el('b','',v),t);return d}));
U.btns=a=>$('#lbtn').replaceChildren(...a.filter(Boolean).map(([t,f,c])=>{const b=el('button',c||'',t);b.onclick=f;return b}));
U.say=t=>{$('#lmsg').textContent=t};U.avg=t=>{$('#lavg').textContent=t};
U.result=(label,v,txt)=>{U.runs.unshift([label,v,txt]);U.runs=U.runs.slice(0,6);$('#lruns').replaceChildren(...U.runs.map(([a,q,t])=>{const r=el('div','lrun'),b=el('i');b.style.width=100*q+'%';const w=el('div','lbar');w.append(b);r.append(el('span','',a),el('b','',t),w);return r}))};
// run f(k) for k=1..n without freezing the page
U.many=(n,f,end)=>{const me=++U.job;let k=0;const go=()=>{if(me!==U.job)return;const t=performance.now();while(k<n&&performance.now()-t<30)f(++k);if(k<n){U.avg(`${k} runs so far…`);return setTimeout(go,0)}end()};go()};
U.stop=()=>{U.job++;U.avg('')};
U.link=()=>{const B={...D,...modes[U.S.mode].def},q=Object.keys(D).filter(k=>U.S[k]!==B[k]).map(k=>k+'='+U.S[k]);$('#lopen').href='#lab'+(q.length?'&'+q.join('&'):'')};
U.fromHash=h=>{const o={};for(const p of h.replace(/^#lab&?/,'').split('&')){const[k,v]=p.split('=');if(!(k in D)||v===undefined||v==='')continue;if(typeof D[k]==='number'){if(isFinite(v))o[k]=Math.max(0,Math.min(100,+v))}else if(/^[a-z]+$/.test(v))o[k]=v}if(o.mode&&!modes[o.mode])delete o.mode;return o};
const tabs=$('#ltabs');for(const k in modes){const b=el('button','',modes[k].name);b.dataset.m=k;b.onclick=()=>U.set({mode:k});tabs.append(b)}
U.set=o=>{U.S={...D,...modes[o.mode||D.mode].def,...o};U.stop();if(U.runsOf!==U.S.mode){U.runs=[];$('#lruns').replaceChildren();U.runsOf=U.S.mode}for(const b of tabs.children)b.setAttribute('aria-pressed',b.dataset.m===U.S.mode);modes[U.S.mode].open();U.link();const on=tabs.querySelector('[aria-pressed=true]');requestAnimationFrame(()=>{tabs.scrollLeft=on.offsetLeft-tabs.offsetLeft-60})};
$('#ldef').onclick=()=>U.set({mode:U.S.mode});if(window.top!==window.self)$('#lopen').hidden=true;
const cv=$('#lc');U.xy=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)*cv.width/b.width,(e.clientY-b.top)*cv.height/b.height]};cv.onclick=e=>modes[U.S.mode].click?.(...U.xy(e));
U.tick=d=>modes[U.S.mode].tick(d);return U}
