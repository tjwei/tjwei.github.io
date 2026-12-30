'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),layerRoot=$('layers');
const scenes=DATA.scenes;let current=-1,items=[],token=0,motionOff=matchMedia('(prefers-reduced-motion: reduce)').matches,hudTimer,started=Date.now(),inPanel=false;
const anims=new Set(),svgNS='http://www.w3.org/2000/svg';
function section(n){if(n<=14)return '機械計算';if(n<=28)return '程式與社群';if(n<=39)return '藝術合作';if(n<=58)return '數學與驗證';if(n<=71)return '未來的市場與形式';return '結尾'}
function fit(){const scale=Math.min(innerWidth/1280,innerHeight/720);stage.style.transform='scale('+scale+')'}
addEventListener('resize',fit);fit();
function safeLink(href){try{let u=new URL(href);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}}
function applyPos(el,p){Object.assign(el.style,{left:p.x+'px',top:p.y+'px',width:p.w+'px',height:p.h+'px'})}
function formatText(node,div){let span=document.createElement('span');span.textContent=node.t;div.append(span);Object.assign(div.style,{fontSize:node.fs+'px',color:node.c,fontWeight:node.bold?'700':'400',textAlign:node.align,justifyContent:node.valign==='center'?'center':'flex-start',padding:(node.inset||[0,0,0,0]).map(x=>x+'px').join(' ')});if(node.name==='Title'||(node.y<180&&node.fs>=36))div.classList.add('title');if(node.link){const h=safeLink(node.link);if(h){const a=document.createElement('a');a.href=h;a.target='_blank';a.rel='noopener noreferrer';a.style.color='inherit';a.textContent=node.t;span.replaceChildren(a)}}}
function createNode(p,n){let outer=document.createElement('div');outer.className='layer';outer.dataset.node=p.i;applyPos(outer,p);outer.style.setProperty('--rot',p.rot+'deg');outer.style.setProperty('--delay',(-((p.i*0.73)%4))+'s');let inner=document.createElement('div');inner.className='inner';outer.append(inner);
 if(p.kind==='text'){inner.classList.add('text');formatText(p,inner)}
 if(p.kind==='shape'||p.kind==='text'){inner.classList.add('shape',p.shape);inner.style.background=p.fill; if(p.bw>0&&p.border!=='transparent')inner.style.border=p.bw+'px solid '+p.border}
 if(p.kind==='img'){inner.classList.add('imagebox','imageIdle');let img=document.createElement('img');img.src=DATA.assets[p.asset];img.alt=p.alt;img.draggable=false;if(p.quadrant!==undefined){inner.classList.add('quadrant-image');img.style.width='200%';img.style.height='200%';img.style.left=-(p.quadrant%2)*100+'%';img.style.top=-Math.floor(p.quadrant/2)*100+'%'}if(p.cutout){inner.classList.add('transparent-cutout');img.style.clipPath=p.cutout}let l=safeLink(p.link);if(l){let a=document.createElement('a');a.href=l;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',p.alt+'，開啟原始影片或資料');a.append(img);inner.append(a)}else inner.append(img)}
 if(p.motion)outer.classList.add(p.motion);return outer;
}
// Visual vocabulary: same canvas, consistent colours. All decorative marks contain no words.
const svg=(body,view='0 0 320 160')=>'<svg xmlns="'+svgNS+'" viewBox="'+view+'" aria-hidden="true">'+body+'</svg>';
const line=(x1,y1,x2,y2,c='#7b9a91',w=3,cl='')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" class="'+cl+'"/>';
const circle=(x,y,r,fill,cl='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" class="'+cl+'"/>';
const box=(x,y,w,h,c,rx=8,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+c+'" '+extra+'/>';
const ink='#254c46',green='#67a78e',blue='#81a5bd',light='#e1efe7',cream='#e9c17c';
function gear(x,y,r,col){let teeth='';for(let k=0;k<12;k++)teeth+='<rect x="'+(x-r*.12)+'" y="'+(y-r-9)+'" width="'+r*.24+'" height="15" rx="2" fill="'+col+'" transform="rotate('+(k*30)+' '+x+' '+y+')"/>';return '<g class="orbit">'+teeth+circle(x,y,r,col)+circle(x,y,r*.54,'#eff6f1')+circle(x,y,r*.19,col)+'</g>'}
function book(){return svg('<g class="float">'+box(50,20,60,116,blue)+box(116,14,60,122,green)+box(182,27,60,109,cream)+[63,129,195].map((x,i)=>box(x,36+i*4,28,4,'#f8faf8',2)+box(x,48+i*4,36,4,'#f8faf8',2)).join('')+line(43,141,260,141,ink,3)+'</g>')}
function web(){return svg(box(30,14,260,135,light,10,'stroke="'+ink+'" stroke-width="3"')+box(30,14,260,22,ink,9)+circle(44,25,4,cream)+circle(57,25,4,green)+[ [97,75],[210,67],[158,120],[251,112] ].map(([x,y],i)=>line(158,87,x,y,blue,3,'flow')+circle(x,y,9,i%2?green:blue,'signal')).join('')+circle(158,87,16,ink,'signal'))}
function graph(isOpen){let p=isOpen?[[42,76],[143,33],[157,121],[264,26],[274,81],[263,135]]:[[40,80],[144,41],[144,119],[258,24],[258,75],[258,132]];let links=isOpen?[[0,1],[0,2],[1,2],[1,3],[1,4],[2,4],[2,5],[3,4],[4,5]]:[[0,1],[0,2],[1,3],[1,4],[2,5]];return svg(links.map(([a,b],i)=>line(...p[a],...p[b],isOpen?green:blue,3,i%2?'flow':'')).join('')+p.map((q,i)=>circle(...q,12,i===0?ink:i%2?green:blue,'signal')).join(''))}
function documents(network){if(network)return graph(true);return svg([20,118,216].map((x,i)=>box(x,20,75,115,i===1?light:'#f6faf7',7,'stroke="'+blue+'" stroke-width="3"')+box(x+13,44,49,6,blue,2)+box(x+13,61,36,5,green,2)+box(x+13,78,45,5,green,2)+(i<2?line(x+80,79,x+93,79,ink,3,'flow'):'')).join(''))}
function phone(){return svg(box(108,5,104,150,ink,14)+box(117,17,86,120,light,9)+[0,1,2,3].flatMap(a=>[0,1,2].map(b=>box(128+b*23,53+a*18,16,13,a===3?green:blue,3))).join('')+box(126,26,66,20,'#c8ded5',4)+circle(160,145,4,cream))}
function mechanical(){return svg('<g>'+box(115,25,90,120,'#4a6664',18)+box(104,17,112,30,ink,13)+box(120,54,80,25,'#d7e8df',5)+[0,1,2,3,4].map(i=>box(127+i*14,58,10,17,'#f8faf8',2)).join('')+[0,1,2,3,4].map(i=>line(128+i*14,95,128+i*14,126,'#9ab9ae',3)+box(124+i*14,102+(i%3)*5,8,16,cream,2)).join('')+'</g><g class="orbit">'+line(160,28,236,14,ink,4)+circle(236,14,8,cream)+'</g>')}
function crowd(small){const picks=small?[[130,117],[173,117]]:[[50,111],[95,111],[140,111],[185,111],[230,111],[270,111]];return svg(picks.map(([x,y],i)=>'<g class="float" style="animation-delay:'+(-i*.62)+'s">'+circle(x,y-52,16,i%2?cream:'#d6ae88')+box(x-19,y-35,38,48,i%2?green:blue,10)+'</g>').join(''))}
function testIcon(){return svg(box(75,18,170,125,light,12,'stroke="'+green+'" stroke-width="3"')+line(100,54,113,66,green,5)+line(113,66,140,39,green,5)+line(153,57,219,57,blue,4)+line(100,93,113,105,green,5)+line(113,105,140,78,green,5)+line(153,96,220,96,blue,4)+circle(229,26,7,cream,'signal'))}
function paths(fast){let route='<path d="M25 116 C75 46 99 125 151 66 S239 87 291 22" fill="none" stroke="'+blue+'" stroke-width="3" stroke-dasharray="5 9"/>';return svg(route+[0,1,2,3].map((i)=>circle(35+i*70,115-i*21,6,green,'signal')).join('')+(fast?'<g class="travel"><path d="M105 67 L160 48 L156 56 L132 70 L144 91 L133 94 L116 79 L97 84 Z" fill="'+ink+'"/></g>':'<g class="travel">'+circle(60,64,11,cream)+line(60,75,60,99,ink,5)+line(61,97,50,116,ink,4)+line(61,97,76,112,ink,4)+line(60,85,43,97,ink,3)+line(60,85,76,92,ink,3)+'</g>'))}
function goBoard(){let l='';for(let i=0;i<7;i++){l+=line(95+i*22,18,95+i*22,150,'#8e7351',1.5)+line(95,18+i*22,227,18+i*22,'#8e7351',1.5)}return svg(box(78,4,166,158,'#e6cc98',8)+l+[[117,40],[139,84],[183,106],[205,62],[95,106],[183,40]].map(([x,y],i)=>circle(x,y,9,i%2?'#f7f6ec':ink,i===5?'signal':'')).join(''))}
function energy(){return svg(gear(110,78,40,blue)+gear(199,80,31,green)+line(29,132,290,132,'#b8cbc1',3))}
function mountains(){let poly='<path d="M0 150 L0 113 L42 53 L80 103 L137 27 L194 108 L226 52 L320 150Z" fill="#c5dcd2"/><path d="M0 150 L48 100 L90 135 L152 75 L211 138 L263 89 L320 150Z" fill="#8fb7a4"/>';return svg(poly+circle(228,26,14,cream,'signal')+circle(155,46,6,'#fff','float')+circle(177,64,4,'#fff','float')+circle(208,85,5,'#fff','float')+circle(239,107,4,'#fff','float'))}
function runner(){
 const limbs=(side)=>`<g class="jog-limbs ${side}">
   <path class="jog-thigh" d="M197 166 L224 206" fill="none" stroke="${side==='rear'?'#405853':'#254A46'}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
   <path class="jog-shin" d="M224 206 L220 253" fill="none" stroke="${side==='rear'?'#C68E73':'#E4AA8C'}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
   <path class="jog-shoe" d="M220 253 L237 253" fill="none" stroke="${side==='rear'?'#54756C':'#F1F4EA'}" stroke-width="12" stroke-linecap="round"/>
   <path class="jog-sole" d="M218 258 L237 258" fill="none" stroke="#153C37" stroke-width="3.5" stroke-linecap="round"/>
 </g>`;
 const arm=(side)=>`<g class="jog-limbs ${side}">
   <path class="jog-upperarm" d="M205 101 L177 124" fill="none" stroke="${side==='rear'?'#628D8D':'#237E72'}" stroke-width="15" stroke-linecap="round"/>
   <path class="jog-forearm" d="M177 124 L189 146" fill="none" stroke="${side==='rear'?'#CA947B':'#E4AA8C'}" stroke-width="12" stroke-linecap="round"/>
 </g>`;
 return svg(`<defs><linearGradient id="jogSky" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#EDF5F1"/><stop offset="1" stop-color="#E0EBE5"/></linearGradient><clipPath id="jogClip"><rect x="0" y="0" width="420" height="325" rx="22"/></clipPath></defs>
 <g clip-path="url(#jogClip)">
 <rect width="420" height="325" fill="url(#jogSky)" rx="22"/>
 <circle cx="340" cy="43" r="24" fill="#F0D497"/>
 <path d="M0 121 L72 65 L134 115 L213 44 L310 114 L376 78 L420 116 V217 H0Z" fill="#CFDED6"/>
 <path d="M0 148 L74 94 L157 151 L248 88 L320 145 L420 103 V221 H0Z" fill="#BAD1C5"/>
 <path d="M0 178 Q110 126 210 171 T420 154 V224 H0Z" fill="#9BBEAA"/>
 <rect y="218" width="420" height="107" fill="#C9DAD0"/>
 <g class="jog-background-train" opacity=".74">
   <rect x="-198" y="167" width="187" height="28" rx="5" fill="#E8EEE9" stroke="#83AAA0" stroke-width="1.5"/>
   <path d="M-14 168 Q-4 172 9 188 L9 194 H-14Z" fill="#E8EEE9" stroke="#83AAA0" stroke-width="1.3"/>
   <rect x="-193" y="181" width="193" height="5" fill="#DCAB78"/>
   ${[-186,-156,-126,-96,-66,-36].map(x=>`<rect x="${x}" y="172" width="15" height="8" rx="2" fill="#799F99"/>`).join('')}
 </g>
 <path d="M-6 196 H426" stroke="#789D94" stroke-width="2" opacity=".5"/>
 <path d="M0 261 H420 V325 H0Z" fill="#D8E5D9"/>
 <path d="M0 263 H420" stroke="#779B88" stroke-width="4"/>
 <g class="jog-ground">${Array.from({length:8},(_,i)=>`<path d="M${i*74-74} 290 h38" stroke="#F6F9F4" stroke-width="3" stroke-linecap="round"/>`).join('')}</g>
 <ellipse class="jog-shadow" cx="196" cy="264" rx="57" ry="6" fill="#779889" opacity=".35"/>
 <g class="jog-bounce">
  ${arm('rear')}${limbs('rear')}
  <path d="M205 98 Q189 100 185 121 L177 157 L205 170 Q213 151 212 136 L225 111 Q220 99 205 98Z" fill="#2F9385"/>
  <path d="M179 152 Q190 161 209 160 L208 177 L184 176 L177 168Z" fill="#244841"/>
  <path d="M201 100 L205 90 L223 94 L225 109" fill="#D99E81"/>
  <path d="M199 69 Q207 52 224 56 Q243 59 247 76 L242 85 Q240 96 226 98 Q210 96 202 86Z" fill="#E4AA8C"/>
  <path d="M197 81 Q193 64 208 57 Q229 47 242 63 Q247 67 247 75 Q228 66 210 74 L208 87Z" fill="#2B4340"/>
  <path d="M239 77 l3 5 -4 2" fill="none" stroke="#B57E66" stroke-width="2" stroke-linecap="round"/>
  <circle cx="237" cy="76" r="2" fill="#354B45"/><path d="M232 90 q5 1 8 -2" fill="none" stroke="#A96F59" stroke-width="1.8" stroke-linecap="round"/>
  ${limbs('front')}${arm('front')}
 </g>
 </g>`,'0 0 420 325');
}
function oracle(){return svg('<g class="float">'+box(106,25,109,113,'#c0d9cb',10,'stroke="'+green+'" stroke-width="2"')+box(115,34,91,97,'#f4f9f4',7)+[0,1,2,3,4].map(i=>line(129,49+i*15,192-(i%3)*10,49+i*15,ink,3)).join('')+'</g>'+circle(160,19,7,cream,'signal'))}
function orbitCover(){return svg('<g opacity=".8">'+gear(85,80,32,blue)+gear(151,79,24,green)+circle(236,80,53,'none')+ '<ellipse cx="236" cy="80" rx="48" ry="19" fill="none" stroke="'+blue+'" stroke-width="2" transform="rotate(-35 236 80)"/><ellipse cx="236" cy="80" rx="48" ry="19" fill="none" stroke="'+green+'" stroke-width="2" transform="rotate(35 236 80)"/>'+circle(236,80,11,cream,'signal')+'</g>')}
function miniGear(){return svg(gear(160,80,54,green))}
function flowDots(){return svg('<path d="M20 82 H300" fill="none" stroke="#80ac99" stroke-width="4" class="flow"/>'+[30,125,210,290].map((x,i)=>circle(x,82,9,i%2?blue:green,'signal')).join(''))}
function wave(){return svg('<path d="M5 80 '+Array.from({length:30},(_,i)=>'L'+(10+i*10)+' '+(80+Math.sin(i*1.6)*(i%5+1)*8)).join(' ')+'" fill="none" stroke="'+green+'" stroke-width="3" class="flow"/><path d="M5 98 '+Array.from({length:30},(_,i)=>'L'+(10+i*10)+' '+(98+Math.sin((i-2)*1.6)*(i%5+1)*6)).join(' ')+'" fill="none" stroke="'+blue+'" stroke-width="3"/>')}
function motif(id,rect,markup){return {i:'m'+id,kind:'motif',x:rect[0],y:rect[1],w:rect[2],h:rect[3],markup}}
function modernMuseum(){
 const caseGlass=(x,y,w,h,inside,label)=>`<g>
   <rect x="${x}" y="${y+h}" width="${w}" height="42" rx="3" fill="#B8C5BE"/>
   <rect x="${x+8}" y="${y+h+42}" width="${w-16}" height="15" rx="2" fill="#849D94"/>
   <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#E7F4F0" fill-opacity=".75" stroke="#A7BCB6" stroke-width="2"/>
   ${inside}
   <path d="M${x+15} ${y+6} h21 l-16 ${h-13} h-13z" fill="white" opacity=".49"/>
   <path d="M${x+w-25} ${y+8} h8 v${h-16} h-8z" fill="white" opacity=".38"/>
   <rect x="${x}" y="${y+h-4}" width="${w}" height="5" fill="#8EAAA0"/>
   <rect x="${x+w/2-40}" y="${y+h+10}" width="80" height="20" rx="3" fill="#F3F5F0"/>
   <text x="${x+w/2}" y="${y+h+25}" text-anchor="middle" font-size="12" fill="#3B5954" font-weight="600">${label}</text>
 </g>`;
 const curta=`<g transform="translate(763 141)">
     <ellipse cx="0" cy="111" rx="47" ry="11" fill="#ADBCB4" opacity=".4"/>
     <rect x="-36" y="16" width="72" height="94" rx="12" fill="#344946"/>
     <rect x="-40" y="12" width="80" height="24" rx="8" fill="#203935"/>
     <ellipse cx="0" cy="12" rx="40" ry="13" fill="#526C66"/>
     <circle cx="0" cy="11" r="7" fill="#AFC2B5"/>
     <path d="M0 11 V-12 L30 -19 V-29" stroke="#29443F" stroke-width="8" stroke-linecap="round" fill="none"/>
     <rect x="25" y="-39" width="12" height="14" rx="3" fill="#213633"/>
     <circle cx="-37" cy="2" r="10" fill="#B85D51"/>
     ${[-23,-9,5,19].map((v,i)=>`<path d="M${v} 49 v40" stroke="#A2B0A6" stroke-width="3"/><rect x="${v-4}" y="${60+(i%3)*5}" width="8" height="11" rx="2" fill="#D8DACE"/>`).join('')}
     <rect x="-38" y="96" width="76" height="18" rx="7" fill="#253D39"/>
   </g>`;
 const felix=`<g transform="translate(969 207)">
   <ellipse cx="0" cy="31" rx="73" ry="9" fill="#BBC7BB" opacity=".6"/>
   <path d="M-65 9 L-58 -27 H55 L66 9 V29 H-65Z" fill="#314B44"/>
   <rect x="-55" y="-30" width="112" height="24" rx="8" fill="#607C6F"/>
   ${Array.from({length:8},(_,i)=>`<rect x="${-48+i*13}" y="-24" width="9" height="9" rx="1.5" fill="#E5E6DB"/><path d="M${-44+i*13} -3 v15" stroke="#B4C5BC" stroke-width="2"/><rect x="${-47+i*13}" y="${2+(i%3)*3}" width="7" height="6" rx="1" fill="#D1D9CC"/>`).join('')}
   <path d="M58 0 H76 L86 -15" stroke="#304B44" stroke-width="6" fill="none" stroke-linecap="round"/>
   <circle cx="87" cy="-16" r="6" fill="#435D51"/>
   <rect x="-65" y="16" width="131" height="12" rx="5" fill="#183A33"/>
   </g>`;
 let rows=Array.from({length:7},(_,i)=>`<g class="compute-row" style="--d:-${i*.21}s"><rect x="303" y="${134+i*12}" width="${50+(i*37%76)}" height="4" rx="2" fill="${i%3===0?'#F0C27E':i%3===1?'#91C6BB':'#A8CCE2'}"/><rect x="437" y="${134+i*12}" width="${20+(i%3)*6}" height="4" rx="2" fill="#CEDFDC"/></g>`).join('');
 const server=(x)=>`<g><rect x="${x}" y="110" width="50" height="164" rx="5" fill="#809994"/><rect x="${x+6}" y="118" width="38" height="148" rx="3" fill="#59746F"/>${Array.from({length:6},(_,i)=>`<rect x="${x+10}" y="${124+i*23}" width="30" height="18" rx="2" fill="#9DB1A9"/><circle class="rack-light" style="--d:-${i*.32}s" cx="${x+34}" cy="${132+i*23}" r="2.8" fill="#F5C56D"/>`).join('')}</g>`;
 return svg(`<defs><linearGradient id="museumBeam" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff3bf" stop-opacity=".65"/><stop offset="1" stop-color="#fff8d6" stop-opacity="0"/></linearGradient></defs>
   <rect x="0" y="0" width="560" height="420" rx="18" fill="#E7F1F1"/>
   <rect x="592" y="0" width="560" height="420" rx="18" fill="#F2F0E8"/>
   <path d="M0 324 H560 V405 Q560 420 544 420 H16 Q0 420 0 405Z" fill="#D6E5E4"/>
   <path d="M592 324 H1152 V405 Q1152 420 1136 420 H608 Q592 420 592 405Z" fill="#E5E2D6"/>
   <text x="30" y="44" font-family="Talk" font-size="24" font-weight="600" fill="#315955">現代運算</text>
   <text x="622" y="44" font-family="Talk" font-size="24" font-weight="600" fill="#756D55">博物館</text>
   <rect x="379" y="82" width="151" height="244" rx="9" fill="#DBE7E4"/>
   ${server(407)}${server(465)}
   <rect x="207" y="274" width="300" height="17" rx="5" fill="#77958B"/>
   <path d="M222 290 V374 M487 290 V374" stroke="#759188" stroke-width="11" stroke-linecap="round"/>
   <rect x="277" y="111" width="198" height="127" rx="11" fill="#294844"/>
   <rect x="288" y="122" width="176" height="105" rx="5" fill="#173936"/>
   ${rows}
   <path d="M357 239 V263 M332 267 H382" stroke="#57766E" stroke-width="9" stroke-linecap="round"/>
   <path d="M276 265 h93 l10 8 h-119z" fill="#CAD4CC"/>
   ${Array.from({length:12},(_,i)=>`<rect x="${280+i*7}" y="268" width="5" height="2.5" rx="1" fill="#68908A"/>`).join('')}
   <ellipse cx="171" cy="377" rx="120" ry="11" fill="#A8BDB4" opacity=".45"/>
   <path d="M118 267 Q91 299 110 323 L135 338 H207 L224 365" fill="none" stroke="#617E85" stroke-width="30" stroke-linecap="round"/>
   <path d="M130 323 H190 L184 374" fill="none" stroke="#365953" stroke-width="22" stroke-linecap="round"/>
   <path d="M177 375 H220 M215 368 H251" stroke="#2E4644" stroke-width="12" stroke-linecap="round"/>
   <path d="M104 257 Q91 269 96 319 H157" fill="none" stroke="#7FA5A0" stroke-width="17" stroke-linecap="round"/>
   <path d="M123 322 V366 M101 367 H157" stroke="#5C7E77" stroke-width="8" stroke-linecap="round"/>
   <path d="M142 179 Q125 196 124 229 L128 280 Q147 293 177 280 L190 230 Q190 202 173 181Z" fill="#517C92"/>
   <g class="typist-head"><path d="M146 148 v31 h28 v-29" fill="#D7A184"/><path d="M137 110 Q149 93 171 100 Q194 109 192 132 L188 149 Q178 169 159 163 Q143 158 138 138Z" fill="#E7B69A"/><path d="M135 143 Q125 111 143 100 Q164 84 187 105 Q194 112 194 126 Q172 116 148 126 L148 141Z" fill="#2F4843"/><circle cx="179" cy="130" r="2.5" fill="#314641"/><path d="M177 146 q4 2 7 0" stroke="#9D6959" stroke-width="2" fill="none" stroke-linecap="round"/></g>
   <g class="typing-hand"><path d="M172 202 Q189 204 198 227 L220 252 L278 264" stroke="#517C92" stroke-width="21" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M264 260 L283 265 L300 264" stroke="#E7B69A" stroke-width="11" fill="none" stroke-linecap="round"/></g>
   <path d="M198 242 L225 260 L273 269" fill="none" stroke="#6D93A3" stroke-width="12" stroke-linecap="round"/>
   <rect x="662" y="77" width="420" height="13" rx="6" fill="#BCC1AF"/>
   <g class="museum-light"><path d="M745 90 h34 l65 237 H678z M966 90h34l65 237H898z" fill="url(#museumBeam)"/></g>
   ${caseGlass(681,112,165,153,curta,'Curta')}${caseGlass(873,112,195,153,felix,'Felix')}
   <path d="M653 329 H1100" stroke="#C9C6B9" stroke-width="3" stroke-linecap="round"/>
   <g class="museum-visitor">
     <ellipse cx="1096" cy="380" rx="32" ry="8" fill="#B9B6A9" opacity=".6"/>
     <path d="M1087 278 L1079 371 M1106 280 L1116 371" stroke="#4B6566" stroke-width="13" stroke-linecap="round"/>
     <path d="M1070 374 h16 M1111 374 h19" stroke="#304844" stroke-width="9" stroke-linecap="round"/>
     <path d="M1070 221 Q1090 211 1113 225 L1118 281 Q1094 290 1070 280Z" fill="#B88059"/>
     <path d="M1087 210 v15 h14 v-14" fill="#DEAD8C"/>
     <circle cx="1091" cy="199" r="21" fill="#E0B190"/>
     <path d="M1073 205 Q1064 193 1074 182 Q1091 168 1108 183 Q1115 194 1110 207 L1102 204 L1105 189 Q1085 194 1073 187Z" fill="#394F47"/>
     <circle cx="1079" cy="198" r="2" fill="#394F47"/>
     <path d="M1075 230 Q1060 254 1049 248 L1037 237" stroke="#B88059" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
     <path d="M1040 241 L1030 234" stroke="#DEAD8C" stroke-width="8" stroke-linecap="round"/>
   </g>
   </svg>`.replace(/<\/svg>$/,''),'0 0 1152 420');
}

function slopContrast(){
 const a=(x,y,t,c='#253C3A',size=15,weight=400)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" font-weight="'+weight+'">'+t+'</text>';
 const b=(x,y,w,h,t,fill='#D6DDED',c='#244061',size=14)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="#9EABB3" stroke-width=".7"/>'+a(x+5,y+h/2+size*.35,t,c,size);
 const sections=[['便民服務','時間公告','常用表單','活動資訊'],['相關法規','歷史資料','證明申請','最新消息'],['網站導覽','行政資訊','常見問題','案件查詢']];
 let buttons=sections.flatMap((row,j)=>row.map((t,i)=>b(18+132*i,147+j*33,126,29,t,['#DEE8F3','#EEE6C8','#DFEBDD'][(i+j)%3],'#264B64',15))).join('');
 const sidebar=['首頁','機關簡介','最新消息','線上申辦','行政服務','法規查詢','網站公告','首長信箱','其他連結'];
 let sid=sidebar.map((t,i)=>b(18,281+i*21,112,20,t,i%2?'#F4F3E2':'#DFE7F4','#274B7A',12)).join('');
 let announcements=['2026/12/15　服務時間調整','2026/11/21　公告申請程序','服務資訊請見相關連結','下載表單請參考左側選單','更多訊息請至其他公告'];
 let ann=announcements.map((t,i)=>a(148,312+i*25,t,i===2?'#AA493C':'#305F83',13)).join('');
 let links=['服務入口','業務專區','活動報名','下載','資料查詢','案件進度','其他網站'];
 let extra=links.map((t,i)=>b(378+(i%2)*75,282+Math.floor(i/2)*35,72,30,t,['#D4DEEC','#EDDFBA','#D7E8CA'][i%3],'#31536B',12)).join('');
 let longRows=[
  ['先說效率，再說效率', '在快速變動的時代，效率不只是效率，','而是一種建構效率的思維與能力。'],
  ['第一個結論是先不要開始','為了掌握目標，須先回顧完成後的成果，','然後才設定開始前的目標。'],
  ['避免重複性的工作','每完成一項工作，都應該將它再完整做一次，','這樣就可以減少不必要的重複。'],
  ['總結與前言','綜上所述，接下來才是本文的前言，','也就是我們還沒有定義的問題。']
 ];
 const textblocks=longRows.map(([h,l1,l2],i)=>{
  let y=132+i*76;
  return a(36,y,h,'#26423E',19,700)+a(36,y+26,l1,'#576561',17)+a(36,y+48,l2,'#576561',17);
 }).join('');
 return svg(`<g font-family="Talk">
   <g>
     <text x="15" y="32" font-size="28" font-weight="700" fill="#294A43">以前的公部門網站</text>
     <rect x="0" y="55" width="550" height="430" rx="9" fill="#FDFDFB" stroke="#B0C2BD" stroke-width="2"/>
     <path d="M8 55 H542 Q550 55 550 64 V80 H0 V64 Q0 55 8 55Z" fill="#6586A5"/>
     <circle cx="17" cy="68" r="4" fill="#D8E9EF"/><circle cx="30" cy="68" r="4" fill="#D8E9EF"/><circle cx="43" cy="68" r="4" fill="#D8E9EF"/>
     <rect x="64" y="61" width="468" height="14" rx="3" fill="#F0F5FA"/>${a(75,72,'www.example.gov.tw/portal/index','#7C8A93',11)}
     <rect x="10" y="87" width="530" height="46" fill="#315D89"/>${a(25,117,'○○機關全球資訊網','#FFFFFF',26,700)}
     <rect x="405" y="104" width="123" height="19" fill="white"/>${a(414,117,'站內搜尋','#7D848A',12)}
     ${buttons}
     <rect x="18" y="250" width="514" height="20" fill="#D7B563"/>${a(24,264,'重要訊息｜請至業務專區、網站公告或相關連結查詢','#634D25',12)}
     ${sid}
     <rect x="140" y="275" width="222" height="176" fill="#FAF9F3" stroke="#9FAEAE"/>
     <rect x="140" y="275" width="222" height="23" fill="#7397AF"/>${a(148,291,'最新消息','#FFFFFF',14,700)}${ann}
     ${extra}
     <rect x="379" y="425" width="144" height="24" fill="#E6D3D0" stroke="#9CA9B8"/>${a(385,442,'線上申辦請按此','#99392E',14,700)}
     <path class="slop-pointer" d="M346 355 l0 26 7 -7 6 13 6 -3 -6 -12 12 -2z" fill="#263A36" stroke="#fff" stroke-width="1.6"/>
   </g>
   <g transform="translate(602 0)">
     <text x="15" y="32" font-size="28" font-weight="700" fill="#294A43">現在的 AI Slop</text>
     <rect x="0" y="55" width="550" height="430" rx="9" fill="#FFFDFC" stroke="#B0C2BD" stroke-width="2"/>
     <rect x="0" y="55" width="550" height="25" rx="7" fill="#DDE8E3"/>
     <circle cx="17" cy="68" r="4" fill="#87A99B"/><circle cx="30" cy="68" r="4" fill="#9FBCB0"/><circle cx="43" cy="68" r="4" fill="#B2C8BF"/>
     <text x="36" y="110" font-size="25" font-weight="700" fill="#173C37">提升工作效率的完整指南</text>
     ${textblocks}
     <rect class="slop-review" x="29" y="294" width="442" height="50" rx="3" stroke="#C88C64" stroke-width="2" fill="none" opacity=".65"/>
     <line x1="36" y1="452" x2="514" y2="452" stroke="#DAE3DD"/>
     ${a(36,473,'（AI 生成文字的示意節錄）','#72837B',13)}
   </g>
 </g>`,'0 0 1152 500');
}

const pairDesign={24:[()=>crowd(false),()=>crowd(true)],48:[testIcon,testIcon],64:[book,web],65:[()=>graph(false),()=>graph(true)],66:[()=>documents(false),()=>documents(true)],67:[()=>paths(false),()=>paths(true)],70:[goBoard,goBoard]};
const humanScenes=new Set([15,21,25,27,28,32,36,38,39,40,41,45,50,59]);
const flowScenes=new Set([6,7,19,22,23,26,31,32,33,39,42,47,49,54,57,62,63,66,71]);
function model(s){let n=s.n,nodes=s.nodes.map(p=>({...p}));
 if(n===23.6){
   nodes.push(motif('slopContrast',[64,141,1152,500],slopContrast()));
   return nodes;
 }
 // Slide 11 in the revised order: computational work versus collection culture.
 if(n===12){
   nodes=nodes.filter(p=>p.name==='Title');
   nodes.push(motif('modernmuseum',[64,188,1152,438],modernMuseum()));
   return nodes;
 }
 // Animate real source vector features by mouth and eye geometry, not text.
 if(humanScenes.has(n)){
   const mouthColor=new Set(['#87534B','#795144','#9A5E55','#8D5B4F','#9D6551','#9A5E55','#A36D59','#8F5D50']);
   let mouths=nodes.filter(p=>p.kind==='shape'&&mouthColor.has(p.fill)&&p.w>=12&&p.w<=28&&p.h<=16);
   for(const p of nodes){if(p.kind!=='shape')continue;let m=mouths.find(m=>Math.abs((p.x+p.w/2)-(m.x+m.w/2))<55&&p.y>=m.y-100&&p.y+p.h<=m.y+15&&p.w<118&&p.h<112);
     if(mouths.includes(p))p.motion='mouth';else if(m&&p.shape==='ellipse'&&p.w<=10&&p.h<=12&&['#193836','#173633','#35423F','#253B37'].includes(p.fill))p.motion='blink';else if(m)p.motion='head';
   }
 }
 // Bars grow to their factual, unchanged values. Labels remain stationary.
 if([11,62].includes(n)){let q=0;for(const p of nodes)if(p.kind==='shape'&&p.w>=20&&p.h>=24&&p.h<=80&&p.y>230&&p.y<565){p.motion='bar';p.delay=q++*.08}}
 // Animate sequentially the material of a diagram, not its wording.
 if(flowScenes.has(n)){let q=0;for(const p of nodes)if(p.kind==='shape'&&((p.h<=10&&p.w>=30&&p.y>180&&p.y<600)||(p.shape==='ellipse'&&p.w>=19&&p.w<=50&&p.h>=19&&p.h<=50))&&!p.motion){p.motion='glow';p.delay=q++*.21}}
 if(n===53){for(const p of nodes)if(p.kind==='shape'&&p.y>305&&p.y<500&&p.w<200&&p.h<130&&p.fill!=='#D5E7E5'&&p.fill!=='#B3CDC7')p.motion='bob'}
 // Filmstrip-like images stay readable and their clickable origins survive.
 // Custom narrative illustrations in formerly text-only comparison scenes.
 if(pairDesign[n]){
   const headings=nodes.filter(p=>p.kind==='text'&&p.y>=220&&p.y<=240&&p.w>500);
   for(const p of nodes){if(p.kind==='text'&&p.y>=310&&p.y<=315&&p.w>500){p.y=466;p.h=103;p.fs=Math.min(p.fs,29);p.valign='center'}}
   nodes.push(motif('L',[127,303,430,150],pairDesign[n][0]()),motif('R',[729,303,430,150],pairDesign[n][1]()));
 }
 // Fine-tuned scene-specific motion, preserving the original labels and measurements.
 if(n===6){for(const p of nodes)if(p.kind==='shape'&&p.fill==='#143531'){p.motion='focuscard';p.delay=-(p.x/376)*1.4}nodes.push(motif('crank',[1045,168,128,99],miniGear()))}
 if(n===7){for(const p of nodes)if(p.t==='851')p.fs*=.87}
 if(n===16){let dots='';for(let k=0;k<45;k++){const r=Math.floor(k/9),c=k%9;dots+=circle(40+c*30,25+r*29,10,k<42?green:'#c6d7d1',k<42?'signal':'')};nodes.push(motif('fortyfive',[105,195,545,345],svg(dots,'0 0 320 160')));for(const p of nodes)if(p.t==='42 / 45 場'||p.t==='標註 #AI'){p.x=696;p.w=490;p.align='left';p.y=p.t==='42 / 45 場'?225:359;p.fs=p.t==='42 / 45 場'?66:51}}
 if(n===17){
   for(const p of nodes){
     if(p.t==='−12.4%'){p.x=64;p.y=238;p.w=425;p.h=140;p.fs=112}
     if(p.t==='美國四年制大學，2026 年秋註冊人數'){p.t='美國四年制大學\n2026 年秋註冊人數';p.x=72;p.y=388;p.w=400;p.h=105;p.fs=32}
     if(p.t?.startsWith('兩年制 −12.3%')){p.y=610;p.fs=25}
   }
   const data=[['四年制大學',87.6],['兩年制',87.7],['研究所',89.6]];
   const groups=data.map(([label,value],i)=>{
     const y=96+i*97, end=183+value*4.45;
     return '<text x="0" y="'+(y+25)+'" font-size="23" font-weight="600" fill="#274742">'+label+'</text>'+
      '<rect x="183" y="'+y+'" width="445" height="21" rx="5" fill="#BAC9C5"/>'+
      '<text x="640" y="'+(y+16)+'" font-size="18" fill="#526B65">100</text>'+
      '<rect x="183" y="'+(y+31)+'" width="'+(value*4.45)+'" height="28" rx="5" fill="#398C78"/>'+
      '<rect class="enroll-gap" x="'+end+'" y="'+(y+31)+'" width="'+((100-value)*4.45)+'" height="28" rx="4" fill="#D6E7E0"/>'+
      '<text x="'+(end-15)+'" y="'+(y+51)+'" font-weight="700" font-size="19" text-anchor="end" fill="white">'+value.toFixed(1)+'</text>';
   }).join('');
   const markup=svg('<g font-family="Talk"><text x="0" y="24" font-size="22" font-weight="600" fill="#34574F">2025 年秋＝100</text>'+
     '<rect x="325" y="10" width="22" height="14" rx="3" fill="#BAC9C5"/><text x="355" y="23" font-size="18" fill="#566F69">2025</text>'+
     '<rect x="450" y="10" width="22" height="14" rx="3" fill="#398C78"/><text x="480" y="23" font-size="18" fill="#34574F">2026</text>'+
     [0,50,100].map(v=>'<path d="M'+(183+4.45*v)+' 61 V354" stroke="#D5E2DD" stroke-dasharray="3 5"/><text x="'+(183+4.45*v)+'" y="51" text-anchor="middle" font-size="15" fill="#677E77">'+v+'</text>').join('')+
     groups+'</g>','0 0 700 367');
   nodes.push(motif('enrollmentChart',[492,204,712,374],markup));
 }
 if(n===18){
   nodes=nodes.filter(p=>p.name==='Title'||p.t?.startsWith('分發入學普通生加權分數'));
   for(const p of nodes)if(p.t?.startsWith('分發入學')){p.y=615;p.fs=25}
   const panel=(x,label,a,b,accent)=>{
     const xp=125,xq=440,yp=v=>302-(v-220)*6.5;
     const ya=yp(a),yb=yp(b),change=(b-a).toFixed(2).replace('-','−');
     return '<g transform="translate('+x+' 0)"><rect width="550" height="409" rx="14" fill="#F0F5F2"/>'+
       '<text x="27" y="38" font-size="30" font-weight="700" fill="#173E38">'+label+'</text>'+
       '<text x="520" y="38" font-size="27" font-weight="700" fill="'+accent+'" text-anchor="end">'+change+'</text>'+
       [220,230,240,250].map(v=>'<line x1="82" x2="504" y1="'+yp(v)+'" y2="'+yp(v)+'" stroke="#CCDAD4" stroke-dasharray="4 6"/><text x="64" y="'+(yp(v)+5)+'" text-anchor="end" font-size="16" fill="#637C74">'+v+'</text>').join('')+
       '<line x1="'+xp+'" y1="107" x2="'+xp+'" y2="302" stroke="#BFCFC8" stroke-width="1.3"/>'+
       '<line x1="'+xq+'" y1="107" x2="'+xq+'" y2="302" stroke="#BFCFC8" stroke-width="1.3"/>'+
       '<path d="M'+xp+' '+ya+' L'+xq+' '+yb+'" fill="none" stroke="'+accent+'" stroke-width="6" stroke-linecap="round"/>'+
       '<circle cx="'+xp+'" cy="'+ya+'" r="9" fill="'+accent+'"/>'+
       '<circle cx="'+xq+'" cy="'+yb+'" r="9" fill="'+accent+'"/>'+
       '<circle class="cutoff-pulse" cx="'+xq+'" cy="'+yb+'" r="15" stroke="'+accent+'" stroke-width="2" fill="none"/>'+
       '<text x="'+xp+'" y="'+(ya-20)+'" text-anchor="middle" font-size="27" font-weight="700" fill="#173E38">'+a.toFixed(2)+'</text>'+
       '<text x="'+xq+'" y="'+(yb-20)+'" text-anchor="middle" font-size="27" font-weight="700" fill="#173E38">'+b.toFixed(2)+'</text>'+
       '<text x="'+xp+'" y="342" text-anchor="middle" font-size="21" fill="#3F5C55">114 學年度</text><text x="'+xp+'" y="365" text-anchor="middle" font-size="17" fill="#637C74">2025</text>'+
       '<text x="'+xq+'" y="342" text-anchor="middle" font-size="21" fill="#3F5C55">115 學年度</text><text x="'+xq+'" y="365" text-anchor="middle" font-size="17" fill="#637C74">2026</text></g>';
   };
   const markup=svg('<g font-family="Talk">'+panel(0,'臺大資工',240.50,228.50,'#28836E')+panel(602,'臺大電機',229,228,'#6A8EA4')+
      '<text x="576" y="433" text-anchor="middle" font-size="18" fill="#617971">兩系採計權重不同</text></g>','0 0 1152 446');
   nodes.push(motif('cutoffChart',[64,183,1152,433],markup));
 }
 if(n===44){for(const p of nodes)if(p.kind==='shape'&&p.w>=490&&p.h>=180)p.motion='focuscard'}
 if(n===52){nodes.push(motif('matches',[86,330,1100,205],svg('<g class="scanrow"><rect x="5" y="2" width="1090" height="34" rx="7" fill="none" stroke="#399778" stroke-width="2.2" opacity=".7"/><path d="M510 20 H580" stroke="#399778" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="7 5" class="flow"/></g>','0 0 1100 205')))}
 if(n===1){nodes.push(motif('cover',[730,88,460,235],orbitCover()));for(const p of nodes)if(p.kind==='text'&&p.fs>=60){p.w=690;p.y=177;p.h=245}}
 if(n===8){nodes.push(motif('mechanical',[1020,455,145,118],miniGear()))}
 if(n===31)nodes.push(motif('wave',[458,172,350,54],wave()))
 if(n===72){
   for(const p of nodes){
      if(p.i===4){p.x=90;p.y=206;p.w=710;p.h=95;p.fs=45}
      if(p.i===5){p.x=90;p.y=329;p.w=710;p.h=88;p.fs=45}
      if(p.i===6){p.x=90;p.y=446;p.w=710;p.h=135;p.fs=43}
   }
   nodes.push(motif('hero',[774,210,438,370],runner()));
   return nodes;
 }
 if(n===56||n===58){
   const text=nodes.filter(p=>p.kind==='text'&&p.y>=200&&p.y<=350&&p.fs>=45);
   for(const p of text){p.x=64;p.w=765;p.fs=48}
   nodes.push(motif('hero',[810,200,395,330],n===56?oracle():n===58?mountains():runner()));
 }
 if(n===73){nodes.push(motif('end',[470,95,340,100],orbitCover()))}
 if(!nodes.some(p=>p.motion||p.kind==='motif'||p.kind==='img'))nodes.push(motif('idle',[1100,46,96,35],svg('<path d="M9 20 H306" stroke="#9ebaae" stroke-width="6" stroke-linecap="round"/><circle cx="45" cy="20" r="9" fill="#488f76" class="sweep"/>','0 0 320 40')));
 return nodes;
}
function make(p,n){if(p.kind==='motif'){const el=document.createElement('div');el.className='layer motif';el.dataset.node=p.i;applyPos(el,p);el.innerHTML=p.markup;return el}const el=createNode(p,n);if(p.delay!==undefined)el.style.setProperty('--delay',p.delay+'s');return el}
function key(p){if(p.kind==='text')return 't|'+p.t+'|'+p.fs+'|'+p.c;if(p.kind==='img')return 'i|'+p.asset+'|'+(p.quadrant??'');if(p.kind==='shape'&&p.w>=140&&p.h>=10)return 's|'+p.shape+'|'+p.fill+'|'+Math.round(p.w/10)+'|'+Math.round(p.h/10);return ''}
function animate(el,frames,opts){const a=el.animate(frames,opts);anims.add(a);a.finished.catch(()=>{}).finally(()=>anims.delete(a));return a}
function settle(){for(const a of anims){try{a.finish()}catch{a.cancel()}}anims.clear();for(const el of layerRoot.querySelectorAll('[data-outgoing]'))el.remove()}
function show(index,{instant=false}={}){
 index=Math.max(0,Math.min(scenes.length-1,index));if(index===current)return;
 settle();const old=current,previous=items;current=index;const s=scenes[index];let dir=old<index?1:-1,same=old>=0&&section(scenes[old].n)===section(s.n);
 const reduced=motionOff||instant||old<0;const dur=reduced?0:same?660:920;const ease='cubic-bezier(.2,.74,.19,1)';token++;
 stage.style.setProperty('--bg',s.bg);stage.style.setProperty('--accent',s.n<=14?'#407f75':s.n<=28?'#527a99':s.n<=39?'#2e8e80':s.n<=58?'#587a91':'#487e71');stage.style.setProperty('--accent2',s.n<=39?'#7c9eb4':'#8aaf97');
 const plan=model(s),matched=new Set(),newItems=[];
 for(let j=0;j<plan.length;j++){const p=plan[j],k=key(p);let oldNode=null;
   if(k&&same){oldNode=previous.filter(q=>!matched.has(q)&&key(q.p)===k).sort((a,b)=>Math.hypot(a.p.x-p.x,a.p.y-p.y)-Math.hypot(b.p.x-p.x,b.p.y-p.y))[0];if(oldNode&&Math.hypot(oldNode.p.x-p.x,oldNode.p.y-p.y)>340)oldNode=null}
   if(oldNode){matched.add(oldNode);const el=oldNode.el,oldP=oldNode.p;applyPos(el,p);if(p.kind==='text'){}if(dur&&p.kind!=='text'){animate(el,[{transform:'translate('+(oldP.x-p.x)+'px,'+(oldP.y-p.y)+'px) scale('+(oldP.w/p.w)+','+(oldP.h/p.h)+')',transformOrigin:'top left'},{transform:'none',transformOrigin:'top left'}],{duration:dur,easing:ease})}newItems.push({p,el});layerRoot.append(el);continue}
   const el=make(p,s.n);layerRoot.append(el);newItems.push({p,el});
   if(dur){const delay=p.kind==='text'?Math.min(265,160+j*2):Math.min(140,j*3);const dx=p.kind==='text'?0:dir*(same?42:95),dy=p.kind==='text'?0:Math.min(20,j*1.1);const a=animate(el,[{opacity:0,transform:'translate('+dx+'px,'+dy+'px)'},{opacity:1,transform:'none'}],{duration:dur-delay,delay,easing:ease,fill:'backwards'});}
 }
 for(const q of previous){if(matched.has(q))continue;const el=q.el;el.dataset.outgoing='1';el.style.pointerEvents='none';if(dur){const dx=q.p.kind==='text'?0:-dir*(same?27:68);let a=animate(el,[{opacity:1,transform:'none'},{opacity:0,transform:'translateX('+dx+'px)'}],{duration:q.p.kind==='text'?Math.min(185,Math.round(dur*.35)):Math.round(dur*.72),easing:'ease-in',fill:'forwards'});a.finished.then(()=>el.remove()).catch(()=>el.remove())}else el.remove()}
 items=newItems;$('progress').firstElementChild.style.width=(100*(current+1)/scenes.length)+'%';$('readout').textContent=(current+1)+' / '+scenes.length+' · '+section(s.n);
 try{history.replaceState(null,'','#'+(index+1))}catch{} document.title=s.title+'｜動態簡報';$('prev').disabled=index===0;$('next').disabled=index===scenes.length-1;
}
function advance(d){show(current+d);hideHint()}
function revealHud(){clearTimeout(hudTimer);$('hud').classList.add('show');hudTimer=setTimeout(()=>$('hud').classList.remove('show'),2600)}
function hideHint(){$('hint').classList.add('hide')}
function toggleMotion(){motionOff=!motionOff;stage.classList.toggle('motionOff',motionOff);$('motion').textContent=motionOff?'恢復動畫':'暫停動畫';if(motionOff)settle()}
function fullscreen(){if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{});else document.exitFullscreen?.().catch(()=>{})}
function openPanel(kind){hideHint();const dlg=$('panel'),body=$('panelBody');body.replaceChildren();
 if(kind==='overview'){$('panelTitle').textContent='場景目錄 · '+scenes.length;let wrap=document.createElement('div');wrap.className='jumplist';for(const [idx,s] of scenes.entries()){let b=document.createElement('button');b.className=idx===current?'selected':'';let i=document.createElement('i');i.textContent=String(idx+1).padStart(2,'0');let span=document.createElement('span');span.textContent=s.title;b.append(i,span);b.onclick=()=>{dlg.close();show(idx,{instant:true})};wrap.append(b)}body.append(wrap)}
 else if(kind==='notes'){$('panelTitle').textContent='講者備註 · '+(current+1);let d=document.createElement('div');d.className='notecontent';d.textContent=scenes[current].notes||'（無額外備註）';body.append(d)}
 else{$('panelTitle').textContent='演講操作';body.innerHTML='<p><b>→ / Space / PageDown</b> 前進一個場景　<b>← / PageUp</b> 返回</p><p><b>F</b> 進入全螢幕　<b>P</b> 暫停或恢復場景循環　<b>O</b> 開啟目錄　<b>N</b> 講者備註　<b>Home / End</b> 開頭／結尾</p><p>每個場景會停留在原位，不會自動前進。文字保持清晰固定；人物、資料流程與特定視覺元素循環動作。移動滑鼠或觸碰畫面下方可顯示控制列。點擊帶 ↗ 的照片，可開啟原始資料或影片（需網路）。</p><p>本檔是獨立的動態版本，依定案 v4 的內容順序，共 '+scenes.length+' 個場景。圖片、字型、程式碼都已內嵌，除外部連結之外離線可播放。</p>'}
 if(!dlg.open)dlg.showModal();inPanel=true}
$('panel').addEventListener('close',()=>{inPanel=false;revealHud()});$('close').onclick=()=>$('panel').close();$('prev').onclick=()=>advance(-1);$('next').onclick=()=>advance(1);$('overview').onclick=()=>openPanel('overview');$('notes').onclick=()=>openPanel('notes');$('help').onclick=()=>openPanel('help');$('full').onclick=fullscreen;$('motion').onclick=toggleMotion;$('start').onclick=()=>{hideHint();revealHud()};
document.addEventListener('keydown',e=>{if(inPanel)return;if(e.key==='Escape'){hideHint();return}if(e.target?.tagName==='BUTTON'&&e.key===' ')return;const k=e.key.toLowerCase();if(['arrowright','arrowdown',' ','pagedown','arrowleft','arrowup','pageup','home','end','f','p','o','n','h'].includes(k)){e.preventDefault();hideHint();if(['arrowright','arrowdown',' ','pagedown'].includes(k))advance(1);else if(['arrowleft','arrowup','pageup'].includes(k))advance(-1);else if(k==='home')show(0);else if(k==='end')show(scenes.length-1);else if(k==='f')fullscreen();else if(k==='p')toggleMotion();else if(k==='o')openPanel('overview');else if(k==='n')openPanel('notes');else if(k==='h')openPanel('help')}});
stage.addEventListener('click',e=>{if(e.target.closest('a,button')||e.pointerType==='touch')return;if(window.getSelection()?.toString())return;advance(1)});
document.addEventListener('pointermove',revealHud,{passive:true});document.addEventListener('touchstart',revealHud,{passive:true});
let touchX=null;stage.addEventListener('touchstart',e=>{touchX=e.touches[0].clientX},{passive:true});stage.addEventListener('touchend',e=>{if(touchX===null)return;const dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>45)advance(dx<0?1:-1);touchX=null},{passive:true});
setInterval(()=>{const secs=Math.floor((Date.now()-started)/1000);$('elapsed').textContent=String(Math.floor(secs/60)).padStart(2,'0')+':'+String(secs%60).padStart(2,'0')},1000);
stage.classList.toggle('motionOff',motionOff);if(motionOff)$('motion').textContent='恢復動畫';const initial=Number(location.hash.slice(1));show(Number.isNaN(initial)||initial<1?0:Math.min(scenes.length-1,initial-1),{instant:true});
window.Talk={show:(n)=>show(n-1,{instant:true}),get current(){return current+1},get count(){return scenes.length},model,scenes}; // local presenter / QA API
