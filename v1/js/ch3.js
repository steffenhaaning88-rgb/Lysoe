'use strict';
/* Kapitel 3: Lavamarken – vulkaner og bjergarter, elektriske kredsløb, energi og lagring, robotprogrammering */
Object.assign(GR[2],{need:6,sol:2,wind:1,cap:4,lamps:1,par:false,chipMax:0,counts:false});
Object.assign(GR[3],{need:12,sol:3,wind:2,cap:6,lamps:1,par:false,chipMax:0,counts:false});
Object.assign(GR[4],{need:18,sol:3,wind:2,cap:6,lamps:2,par:false,chipMax:6,counts:true});
Object.assign(GR[5],{need:24,sol:4,wind:3,cap:8,lamps:2,par:true,chipMax:5,counts:true});
CHAP[2].teaser='Tågen letter over lavamarken ved vulkanen mod nordøst. Holdet skal have strøm – og det gamle vejrfyr skal tændes igen.';
CHAP[3]={title:'Lavamarken',region:3,teaser:'',doneText:'Stationen har strøm døgnet rundt, og vejrfyret lyser igen over havet. Robotten bærer sten for holdet.'};
const SAMPLES=[{x:49,y:18,id:'basalt',n:'Basalt'},{x:58,y:20,id:'pimpsten',n:'Pimpsten'},{x:60,y:15,id:'obsidian',n:'Obsidian'}];
const FYR={x:64,y:21},SHOP={x:33,y:38};
NOOBJ.push(...SAMPLES.map(s=>({...s,r:1.2})),{...FYR,r:1.5},{...SHOP,r:1});
HOOKS.start.push(s=>{SAMPLES.forEach(p=>s.ents.push({k:'sample',x:p.x,y:p.y,id:p.id,hidden:true}));s.ents.push({k:'shop',...SHOP,hidden:true},{k:'fyr',...FYR});});
HOOKS.morning.push(()=>{if(!E('battery'))return;const p=power();return p.night>=G().need?tr('Batterierne holdt lyset tændt hele natten.'):tr('Strømmen slap op i løbet af natten.');});

/* ---------- ting på kortet ---------- */
KINDS.lamp={};
KINDS.sample={use:e=>takeSample(e),draw:e=>at(e.x,e.y,c=>{const col={basalt:['#2e2a2e','#6a6168'],pimpsten:['#9c958c','#e4ddd2'],obsidian:['#0b0b14','#5a5a8a']}[e.id];
 shadow(c,24,40,14,5);c.save();c.translate(24,28);for(let i=0;i<3;i++){c.rotate(2.1);blob(c,6,0,8-i,col[0],col[1]);}c.restore();
 const p=.5+.5*Math.sin(tNow*3+e.x);c.strokeStyle=`rgba(255,216,74,${.4+.5*p})`;c.lineWidth=3;c.beginPath();c.arc(24,28,17,0,7);c.stroke();label(c,'?',24,4,16);})};
KINDS.shop={use:()=>openCircuit(),draw:e=>at(e.x,e.y,c=>{shadow(c,24,43,20,5);c.fillStyle='#8b5a2b';c.fillRect(4,18,40,8);c.fillRect(6,26,4,17);c.fillRect(38,26,4,17);
 c.fillStyle='#2b9348';c.fillRect(10,8,12,10);c.fillStyle='#f2c230';c.beginPath();c.arc(32,12,6,0,7);c.fill();c.strokeStyle='#e5533d';c.lineWidth=2;c.beginPath();c.moveTo(16,8);c.quadraticCurveTo(24,0,32,6);c.stroke();label(c,tr('Værksted'),24,-6,12);})};
KINDS.solar={draw:e=>at(e.x,e.y,c=>{shadow(c,24,42,18,5);c.fillStyle='#5a5f66';c.fillRect(22,26,4,16);c.save();c.translate(24,22);c.transform(1,0,-.35,.7,0,0);
 const g=c.createLinearGradient(-20,-14,20,14);g.addColorStop(0,'#3b7fd6');g.addColorStop(1,'#16336b');c.fillStyle=g;c.fillRect(-20,-14,40,28);c.strokeStyle='#cfd8e3';c.lineWidth=1.2;c.strokeRect(-20,-14,40,28);
 for(let i=1;i<4;i++){c.beginPath();c.moveTo(-20+i*10,-14);c.lineTo(-20+i*10,14);c.stroke();}c.beginPath();c.moveTo(-20,0);c.lineTo(20,0);c.stroke();
 if(S.dayT<DUSK){c.fillStyle=`rgba(255,255,255,${.2+.2*Math.sin(tNow*2+e.x)})`;c.fillRect(-14,-12,8,24);}c.restore();})};
KINDS.wind={draw:e=>at(e.x,e.y,c=>{shadow(c,24,43,8,3);c.fillStyle='#e9ecef';c.strokeStyle=OUT;c.lineWidth=1.2;c.beginPath();c.moveTo(21,43);c.lineTo(23,-20);c.lineTo(25,-20);c.lineTo(27,43);c.closePath();c.fill();c.stroke();
 const a=tNow*3+e.x;for(let k=0;k<3;k++){c.save();c.translate(24,-22);c.rotate(a+k*2.094);c.fillStyle='#fff';c.beginPath();c.ellipse(0,-12,3.5,13,0,0,7);c.fill();c.stroke();c.restore();}
 c.fillStyle='#5a5f66';c.beginPath();c.arc(24,-22,3,0,7);c.fill();})};
KINDS.battery={use:()=>openPower(),light:()=>1.2,draw:e=>at(e.x,e.y,c=>{shadow(c,24,43,16,5);const g=c.createLinearGradient(8,10,40,42);g.addColorStop(0,'#5a5f66');g.addColorStop(1,'#1f2a2e');c.fillStyle=g;c.beginPath();c.roundRect(8,10,32,32,5);c.fill();
 c.strokeStyle=OUT;c.stroke();c.fillStyle='#ffd84a';c.fillRect(18,4,12,6);const p=power(),lvl=clamp(p.stored/Math.max(1,p.capT),0,1);c.fillStyle='#2b2b2b';c.fillRect(14,16,20,20);c.fillStyle=lvl>.5?'#3fae5a':'#f2c230';c.fillRect(14,36-20*lvl,20,20*lvl);
 c.fillStyle='#fff';c.beginPath();c.moveTo(26,17);c.lineTo(19,27);c.lineTo(24,27);c.lineTo(21,35);c.lineTo(29,24);c.lineTo(24,24);c.closePath();c.fill();label(c,tr('Batteri'),24,-4,12);})};
KINDS.fyr={use:()=>openRobot(),light:()=>S.fyrLit?6:0,draw:e=>at(e.x,e.y,c=>{shadow(c,24,44,16,5);
 const g=c.createLinearGradient(12,0,36,0);g.addColorStop(0,'#f4f1ea');g.addColorStop(1,'#bdb6a8');c.fillStyle=g;c.strokeStyle=OUT;c.lineWidth=1.5;c.beginPath();c.moveTo(12,44);c.lineTo(17,-34);c.lineTo(31,-34);c.lineTo(36,44);c.closePath();c.fill();c.stroke();
 c.fillStyle='#d62839';[[-14,8],[14,8]].forEach(([y,h])=>{c.fillRect(14,y,20,h);});c.fillStyle='#1f2a2e';c.fillRect(14,-42,20,8);c.fillStyle=S.fyrLit?'#ffe36b':'#7f8c95';c.fillRect(16,-56,16,14);c.strokeRect(16,-56,16,14);
 c.fillStyle='#d62839';c.beginPath();c.moveTo(13,-56);c.lineTo(24,-66);c.lineTo(35,-56);c.fill();
 if(S.fyrLit){const a=tNow*1.5;c.save();c.translate(24,-49);c.rotate(a);const bg=c.createLinearGradient(0,0,140,0);bg.addColorStop(0,'rgba(255,240,150,.75)');bg.addColorStop(1,'rgba(255,240,150,0)');c.fillStyle=bg;c.beginPath();c.moveTo(0,0);c.lineTo(140,-18);c.lineTo(140,18);c.closePath();c.fill();c.restore();}
 label(c,tr('Vejrfyret'),24,-72,13);})};

/* ---------- byggemenu ---------- */
const avail3=()=>S.open.includes(3)&&MIS.findIndex(m=>m.id==='power')<=S.mission;
BUILDS.solar={label:'Solcelle',show:()=>S.open.includes(3),avail:avail3,suggest:()=>MIS[S.mission]&&MIS[S.mission].id==='power',cost:()=>'En solcelle koster 3 brædder og 1 sten.',
 info:(r,ri)=>{const ok=S.inv.braedt>=3&&S.inv.sten>=1;return{html:ri.bad?`<div class="bad">${tr('Feltet er optaget.')}</div>`:ok?`<div class="ok">${tr('Solcellen laver strøm om dagen, når solen skinner.')} (${G().sol} ${tr('enheder pr. dag')})</div>`:`<div class="bad">${tr('En solcelle koster 3 brædder og 1 sten.')}</div>`,can:!ri.bad&&ok};},
 place:r=>{S.inv.braedt-=3;S.inv.sten-=1;addEnt({k:'solar',x:r.x,y:r.y});}};
BUILDS.wind={label:'Vindmølle',show:()=>S.open.includes(3),avail:avail3,cost:()=>'En vindmølle koster 5 brædder og 3 sten.',
 info:(r,ri)=>{const ok=S.inv.braedt>=5&&S.inv.sten>=3;return{html:ri.bad?`<div class="bad">${tr('Feltet er optaget.')}</div>`:ok?`<div class="ok">${tr('Vindmøllen laver strøm både dag og nat, når det blæser.')} (${G().wind} ${tr('enheder pr. nat')})</div>`:`<div class="bad">${tr('En vindmølle koster 5 brædder og 3 sten.')}</div>`,can:!ri.bad&&ok};},
 place:r=>{S.inv.braedt-=5;S.inv.sten-=3;addEnt({k:'wind',x:r.x,y:r.y});}};
BUILDS.battery={label:'Batteri',show:()=>S.open.includes(3),avail:avail3,cost:()=>'Et batteri koster 4 sten og 2 skaller.',
 info:(r,ri)=>{const ok=S.inv.sten>=4&&S.inv.skal>=2;return{html:ri.bad?`<div class="bad">${tr('Feltet er optaget.')}</div>`:ok?`<div class="ok">${tr('Batteriet gemmer strøm fra dagen til natten.')} (${G().cap} ${tr('enheder')})</div>`:`<div class="bad">${tr('Et batteri koster 4 sten og 2 skaller.')}</div>`,can:!ri.bad&&ok};},
 place:r=>{S.inv.sten-=4;S.inv.skal-=2;addEnt({k:'battery',x:r.x,y:r.y});}};
function power(){const g=G(),s=ES('solar').length,w=ES('wind').length,b=ES('battery').length;const day=s*g.sol,capT=b*g.cap,stored=Math.min(day,capT),night=stored+w*g.wind;return{s,w,b,day,capT,stored,night};}

/* ---------- opgaver ---------- */
MIS.push(
 {ch:3,id:'samples',who:'Ingrid',goal:()=>tr('Find 3 slags sten på lavamarken'),prog:()=>`${tr('Prøver')}: ${(S.samples||[]).length} ${tr('af')} 3`,
  start:()=>{ES('sample').forEach(e=>e.hidden=false);rebuildGrid();},
  intro:()=>'Tågen er væk fra lavamarken! Her kan man se, hvordan øen blev bygget af vulkanen. Jeg har sat gule ringe ved tre forskellige slags sten. Kan du hente en prøve af hver? De ligger nordøst for broen.',
  done:()=>(S.samples||[]).length>=3,ok:()=>unlock('vulkan'),
  hints:()=>['Gå over broen og mod nord. Kig efter gule ringe på den mørke lavasten.','Prøverne ligger rundt om vulkanen mod nordøst. Brug kompasset.']},
 {ch:3,id:'circuit',who:'Malik',goal:()=>tr('Få lampen til at lyse i værkstedet'),prog:()=>tr('Tryk på værkstedet ved lejren'),
  start:()=>{E('shop').hidden=false;rebuildGrid();},
  intro:()=>G().lamps>1?(G().par?'Vi skal have lys i hytten! I værkstedet ved lejren ligger et batteri, en kontakt og to lamper. Forbind dem, så begge lamper lyser – og så den ene stadig lyser, hvis den anden går i stykker.':'Vi skal have lys i hytten! I værkstedet ved lejren ligger et batteri, en kontakt og to lamper. Forbind dem med ledninger, så kontakten tænder og slukker begge lamper.'):'Vi skal have lys i hytten! I værkstedet ved lejren ligger et batteri, en kontakt og en lampe. Forbind dem med ledninger, så kontakten kan tænde og slukke lampen.',
  done:()=>!!S.concepts.kredslob,
  hints:()=>['Strømmen skal kunne løbe hele vejen rundt: fra batteriet, gennem lampen og kontakten og tilbage til batteriet.','En ledning direkte fra batteriets ene ende til den anden er en kortslutning. Så kommer strømmen slet ikke forbi lampen.',G().par?'I et parallelt kredsløb har hver lampe sin egen vej tilbage til batteriet.':'Hvis der er en ledning hen over kontakten, kan kontakten ikke slukke lampen.']},
 {ch:3,id:'power',who:'Malik',goal:()=>`${tr('Skaf')} ${G().need} ${tr('enheder strøm til natten')}`,prog:()=>{const p=power();return`${tr('Strøm om natten')}: ${p.night} ${tr('af')} ${G().need}`;},
  intro:()=>`Lampen virker! Men om natten skinner solen ikke. Lampen og radioen skal bruge ${G().need} enheder strøm hver nat. Byg solceller, vindmøller og batterier. Solceller laver strøm om dagen, batterier gemmer den til natten, og vindmøller kører, når det blæser.`,
  done:()=>E('battery')&&power().night>=G().need,ok:()=>{unlock('energi',power());addEnt({k:'lamp',x:0,y:0,hidden:true});},
  hints:()=>{const g=G(),p=power();return[`Lige nu får I ${p.night} enheder om natten. I skal bruge ${g.need}. Tryk på batteriet for at se regnestykket.`,`Solcellerne laver ${g.sol} enheder hver om dagen, men batterierne kan kun gemme ${g.cap} hver. Strøm, der ikke kan gemmes, går tabt.`,`Vindmøller giver ${g.wind} enheder hver om natten, også uden batteri.`,'Batterier koster skaller. Saml flere ved lavvande.'];}},
 {ch:3,id:'robot',who:'Ingrid',goal:()=>tr('Programmér robotten og tænd vejrfyret'),prog:()=>tr('Tryk på vejrfyret ved kysten'),
  intro:()=>'Det gamle vejrfyr står ved kysten øst for vulkanen. Det skal have en tung sten som modvægt, før lampen kan drejes. Malik har bygget en lille robot, der kan bære stenen – men den skal programmeres!',
  done:()=>!!S.fyrLit,ok:()=>unlock('robot'),
  hints:()=>['Robotten gør præcis, hvad du beder den om – i den rækkefølge, du lægger klodserne.','Først skal robotten hen til stenene og samle en op. Så skal den hen til fyret og lægge den.',G().counts?'Tryk på en klods for at gentage den 2, 3 eller flere gange. Så bruger du færre klodser.':'Undgå de røde lavafelter.']}
);
CON.push(
 {ch:3,id:'vulkan',t:'Vulkaner og bjergarter',txt:()=>tr('En vulkan er et sted, hvor smeltet sten fra jordens indre kommer op. Når lavaen køler af, bliver den til nye bjergarter. Basalt er mørk og tung. Pimpsten er fuld af luftbobler, så den kan flyde på vand. Obsidian blev afkølet så hurtigt, at den ligner glas.'),
  svg:'<path d="M20 100L80 30h40l60 70z" fill="#4a3f45"/><path d="M80 30h40l-8 10H88z" fill="#e8833a"/><path d="M96 30c-2-10 4-16 0-26M104 30c2-8-2-14 2-22" stroke="#8a8f96" stroke-width="4" fill="none"/><path d="M95 40l-8 30M105 40l10 40" stroke="#e8833a" stroke-width="4"/>'},
 {ch:3,id:'kredslob',t:'Elektriske kredsløb',txt:()=>tr('Strøm kan kun løbe, hvis der er en lukket vej hele vejen rundt fra batteriet og tilbage igen. Det kaldes et kredsløb. En kontakt åbner og lukker vejen. En ledning direkte mellem batteriets ender er en kortslutning – den er farlig og får batteriet til at blive varmt.')+(G().par?' '+tr('I et parallelt kredsløb har hver lampe sin egen vej, så de andre lyser videre, hvis én går i stykker.'):''),
  svg:'<rect x="20" y="40" width="20" height="40" fill="#5a5f66"/><path d="M30 40V20h140v80H30V80" stroke="#e5533d" stroke-width="3" fill="none"/><circle cx="100" cy="20" r="12" fill="#ffe36b" stroke="#1f2a2e"/><path d="M150 100l14-12" stroke="#1f2a2e" stroke-width="3"/>'},
 {ch:3,id:'energi',t:'Energi og lagring',txt:c=>`${tr('Solceller laver strøm af sollys, og vindmøller laver strøm af vind. Solen skinner kun om dagen, så strømmen skal gemmes i batterier til natten.')} ${S.grade>=3?`${tr('Om natten')}: ${c.stored} ${tr('fra batterierne')} + ${c.w} × ${G().wind} ${tr('fra vindmøllerne')} = ${c.night} ${tr('enheder')}.`:''}`,
  svg:'<circle cx="34" cy="28" r="14" fill="#ffd84a"/><rect x="60" y="50" width="40" height="26" fill="#2d5fa8" transform="skewX(-20)"/><path d="M150 100V30" stroke="#ccc" stroke-width="4"/><path d="M150 30l-4-22 8 0z M150 30l20 10-6 6z M150 30l-20 10 6 6z" fill="#fff" stroke="#999"/>'},
 {ch:3,id:'robot',t:'Robotter og programmer',txt:()=>tr('Et program er en række kommandoer, som en robot følger én efter én. Robotten tænker ikke selv – den gør præcis, hvad programmet siger. Hvis noget går galt, finder man fejlen og retter programmet. Det kaldes at fejlfinde.')+(G().counts?' '+tr('En gentagelse gør programmet kortere.'):''),
  svg:'<rect x="70" y="30" width="60" height="50" rx="8" fill="#8a8f96"/><circle cx="88" cy="52" r="7" fill="#7ff0ff"/><circle cx="112" cy="52" r="7" fill="#7ff0ff"/><rect x="80" y="80" width="12" height="20" fill="#5a5f66"/><rect x="108" y="80" width="12" height="20" fill="#5a5f66"/><path d="M100 30V14" stroke="#5a5f66" stroke-width="3"/><circle cx="100" cy="12" r="4" fill="#e5533d"/>'}
);

/* ---------- prøver ---------- */
function takeSample(e){S.samples=S.samples||[];if(!S.samples.includes(e.id)){S.samples.push(e.id);const s=SAMPLES.find(s=>s.id===e.id);
 const txt={basalt:'Basalt! Den mørke, tunge sten, som det meste af øen er lavet af.',pimpsten:'Pimpsten! Den er fuld af små huller med luft. Den er så let, at den kan flyde.',obsidian:'Obsidian! Den blanke, sorte sten blev til, da lavaen kølede helt vildt hurtigt.'}[e.id];
 say('Ingrid',txt);sfx('pick');burst(e.x+.5,e.y+.5,'#ffd84a',12);delEnt(e);checkMission();}}

/* ---------- kredsløbet ---------- */
const CP={'B+':[70,95],'B-':[70,215],L1a:[170,40],L1b:[250,40],Sa:[380,110],Sb:[380,200],L2a:[250,270],L2b:[170,270]};
function wireSet(){const g=G();const w=[['B+','L1a'],['L1b','Sa'],['B+','B-']];
 if(g.lamps===1)w.push(['Sb','B-'],['L1b','B-'],['Sa','Sb']);
 else if(!g.par)w.push(['Sb','L2a'],['L2b','B-'],['L1b','L2a'],['Sa','Sb']);
 else w.push(['Sb','B-'],['L2a','L1b'],['L2b','L1a'],['L2b','B-'],['Sa','Sb']);
 return w;}
let cir=null;
function openCircuit(){const W2=wireSet();cir=cir||{on:W2.map(()=>false),sw:true,tries:0};if(cir.on.length!==W2.length)cir.on=W2.map(()=>false);renderCircuit();}
function cirState(on,sw,lamps){
 const W2=wireSet(),g=G();const edges=[];W2.forEach((w,i)=>{if(on[i])edges.push({a:w[0],b:w[1],t:'w'});});if(sw)edges.push({a:'Sa',b:'Sb',t:'w'});
 const L=[['L1a','L1b']];if(g.lamps>1)L.push(['L2a','L2b']);L.forEach((l,i)=>{if(lamps[i])edges.push({a:l[0],b:l[1],t:'L'+i});});
 const paths=[];const go=(n,used,seen)=>{if(n==='B-'){paths.push(used.slice());return;}edges.forEach((e,i)=>{if(used.includes(i))return;const nx=e.a===n?e.b:e.b===n?e.a:null;if(!nx||seen.has(nx))return;seen.add(nx);used.push(i);go(nx,used,seen);used.pop();seen.delete(nx);});};
 go('B+',[],new Set(['B+']));const short=paths.some(p=>p.every(i=>edges[i].t==='w'));const lit=L.map((_,k)=>!short&&paths.some(p=>p.some(i=>edges[i].t==='L'+k)));return{lit,short};}
function renderCircuit(){
 const W2=wireSet(),g=G(),st=cirState(cir.on,cir.sw,[1,1]);
 const lamp=(a,b,on)=>{const [x1,y1]=CP[a],[x2,y2]=CP[b],cx=(x1+x2)/2,cy=(y1+y2)/2;return`${on?`<circle cx="${cx}" cy="${cy}" r="34" fill="rgba(255,227,107,.45)"/>`:''}<line x1="${x1}" y1="${y1}" x2="${cx-14}" y2="${cy}" stroke="#555" stroke-width="3"/><line x1="${cx+14}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="#555" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="16" fill="${on?'#ffe36b':'#eee'}" stroke="#1f2a2e" stroke-width="2"/><path d="M${cx-7} ${cy+3}q7-12 14 0" stroke="#1f2a2e" fill="none"/>`;};
 const wires=W2.map((w,i)=>{const [x1,y1]=CP[w[0]],[x2,y2]=CP[w[1]];const on=cir.on[i];return`<g data-act="cwire" data-i="${i}" style="cursor:pointer"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="transparent" stroke-width="22"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${on?'#e5533d':'#9aa'}" stroke-width="${on?5:3}" stroke-dasharray="${on?'':'6 6'}"/></g>`;}).join('');
 const [sax,say2]=CP.Sa,[sbx,sby]=CP.Sb;
 const svg=`<svg viewBox="0 0 460 310" style="width:100%;max-height:330px;background:#fff;border-radius:12px">${wires}
  <rect x="52" y="95" width="36" height="120" rx="6" fill="#5a5f66"/><rect x="62" y="85" width="16" height="10" fill="#ffd84a"/><text x="70" y="140" fill="#fff" font-size="18" text-anchor="middle">+</text><text x="70" y="200" fill="#fff" font-size="22" text-anchor="middle">−</text>
  ${lamp('L1a','L1b',st.lit[0])}${g.lamps>1?lamp('L2b','L2a',st.lit[1]):''}
  <g data-act="cswitch" style="cursor:pointer"><rect x="350" y="110" width="60" height="90" fill="transparent"/><circle cx="${sax}" cy="${say2}" r="5"/><circle cx="${sbx}" cy="${sby}" r="5"/><line x1="${sax}" y1="${say2}" x2="${cir.sw?sbx:sbx+40}" y2="${cir.sw?sby:sby-30}" stroke="#1f2a2e" stroke-width="5" stroke-linecap="round"/><text x="420" y="160" font-size="13">${tr(cir.sw?'tændt':'slukket')}</text></g>
  ${Object.entries(CP).filter(([k])=>g.lamps>1||!k.startsWith('L2')).map(([k,[x,y]])=>`<circle cx="${x}" cy="${y}" r="5" fill="#1f2a2e"/>`).join('')}
  ${st.short?`<text x="230" y="160" text-anchor="middle" font-size="20" font-weight="700" fill="#e5533d">${tr('Kortslutning!')}</text>`:''}</svg>`;
 openModal('circuit',`<h2>${tr('Værkstedet')}</h2><p>${tr('Tryk på de stiplede linjer for at lægge en ledning. Tryk på kontakten for at tænde og slukke.')}</p>${svg}
 <p id="cimsg" style="font-weight:700;min-height:1.4em"></p><div class="acts"><button data-act="close">${tr('Luk')}</button><button class="pri" data-act="ctest">${tr('Test kredsløbet')}</button></div>`);
}
function circuitTest(){
 const g=G(),n=g.lamps,all=Array(n).fill(1);cir.tries++;
 const on=cirState(cir.on,true,all),off=cirState(cir.on,false,all);let ok=!on.short&&on.lit.every(Boolean)&&off.lit.every(l=>!l),msg;
 if(on.short)msg='Kortslutning! Strømmen løber udenom lampen. Fjern ledningen direkte mellem batteriets ender.';
 else if(!on.lit.every(Boolean))msg='Ikke alle lamper lyser, når kontakten er tændt. Strømmen skal hele vejen rundt.';
 else if(!off.lit.every(l=>!l))msg='Lamperne lyser, selv når kontakten er slukket. Strømmen finder en vej udenom kontakten.';
 if(ok&&g.par){const one=cirState(cir.on,true,[0,1]);if(!one.lit[1]){ok=false;msg='Begge lamper lyser – men hvis lampe 1 går i stykker, slukker lampe 2 også. Giv hver lampe sin egen vej.';}}
 skill('kredslob',ok&&cir.tries<=2);
 if(ok){unlock('kredslob');if(cir.tries===1)stars('circuit','Kredsløbet virkede i første forsøg');sfx('zap');$('#cimsg').textContent=tr('Det virker! Kontakten tænder og slukker lyset.');setTimeout(()=>{closeModal();checkMission();},1600);}
 else{$('#cimsg').textContent=tr(msg);sfx('zap');if(cir.tries>=2)say('Pip',MIS.find(m=>m.id==='circuit').hints()[cir.tries%3]);}
}

/* ---------- strøm ---------- */
function openPower(){
 const g=G(),p=power();const eq=S.grade===2?`${tr('Batterierne gemmer')} ${p.stored} ${tr('og vindmøllerne giver')} ${p.w*g.wind}. ${tr('I alt')} ${p.night}.`
  :`${tr('Om dagen')}: ${p.s} × ${g.sol} = ${p.day}. ${tr('Batterierne kan gemme')} ${p.b} × ${g.cap} = ${p.capT}, ${tr('så der gemmes')} ${p.stored}. ${tr('Om natten')}: ${p.stored} + ${p.w} × ${g.wind} = ${p.night}.`;
 const blk=(n,col)=>[...Array(Math.max(0,n))].map(()=>`<span style="display:inline-block;width:16px;height:16px;margin:1px;border-radius:3px;background:${col}"></span>`).join('');
 openModal('power',`<h2>${tr('Strøm til natten')}</h2><p>${tr('Solceller')}: <b>${p.s}</b> · ${tr('Vindmøller')}: <b>${p.w}</b> · ${tr('Batterier')}: <b>${p.b}</b></p>
 <p>${tr('Dag')}: ${blk(p.day,'#ffd84a')}</p><p>${tr('Gemt')}: ${blk(p.stored,'#3fae5a')}${blk(p.capT-p.stored,'#ddd')}</p><p>${tr('Nat')}: ${blk(p.night,'#2d7dd2')} ${tr('Behov')}: ${blk(g.need,'#e5533d')}</p>
 <div class="eq" style="font-size:19px">${eq}</div><p>${p.night>=g.need?`<b class="ok">${tr('Det rækker hele natten!')}</b>`:`${tr('I mangler')} ${g.need-p.night} ${tr('enheder.')}`}</p>
 <div class="acts"><button class="pri" data-act="close">${tr('Luk')}</button></div>`);
}

/* ---------- robotten ---------- */
const RMAP=['S..L..','.L.L.G','.L....','...LL.','P.....'];
let rob=null;
function openRobot(){
 if(S.fyrLit){say('Ingrid','Vejrfyret lyser over havet. Nu kan skibene se Lysø om natten.');return;}
 if(MIS[S.mission]&&MIS[S.mission].id!=='robot'&&!S.chDone.includes(3)){say('Pip','Vejrfyret er gammelt og slukket. Det skal vi nok se på senere.');return;}
 rob=rob||{prog:[],tries:0};rob.run=null;renderRobot();
}
function renderRobot(){
 const g=G(),cell=48;const cells=RMAP.map((r,y)=>[...r].map((ch,x)=>`<rect x="${x*cell}" y="${y*cell}" width="${cell-2}" height="${cell-2}" rx="6" fill="${ch==='L'?'#e8833a':'#3a3638'}"/>${ch==='G'?`<g transform="translate(${x*cell+23},${y*cell+23})"><path d="M-6 16l3-26h6l3 26z" fill="#f4f1ea"/><rect x="-5" y="-2" width="10" height="5" fill="#d62839"/><rect x="-5" y="-18" width="10" height="7" fill="#ffe36b"/></g>`:''}${ch==='P'?`<circle cx="${x*cell+23}" cy="${y*cell+23}" r="12" fill="#9aa0a6"/>`:''}`).join('')).join('');
 const sym={u:'↑ N',d:'↓ S',l:tr('← V'),r:tr('→ Ø'),p:tr('Saml'),o:tr('Læg')};
 const chips=rob.prog.map((c,i)=>`<button class="sm" data-act="rchip" data-i="${i}" style="background:#fff">${sym[c.c]}${c.n>1?' ×'+c.n:''}</button>`).join('')||`<span class="small">${tr('Tryk på klodserne herunder for at bygge et program.')}</span>`;
 const lim=g.chipMax?`<p class="small">${tr('Robotten kan højst huske')} <b>${g.chipMax}</b> ${tr('klodser.')} ${tr('Tryk på en klods i programmet for at gentage den flere gange.')}</p>`:`<p class="small">${tr('Tryk på en klods i programmet for at fjerne den.')}</p>`;
 openModal('robot',`<h2>${tr('Robotten')}</h2><p>${tr('Få robotten til at hente en sten (grå) og lægge den ved vejrfyret. Undgå lavaen (orange).')}</p>
 <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start"><svg id="rsvg" viewBox="0 0 288 240" style="width:min(100%,300px);background:#1f2a2e;border-radius:12px">${cells}<g id="rbot"></g></svg>
 <div style="flex:1;min-width:220px"><div class="row" style="min-height:48px;background:#f1ead9;border-radius:12px;padding:6px">${chips}</div>${lim}
 <div class="row">${Object.entries(sym).map(([k,v])=>`<button class="sm" data-act="radd" data-c="${k}">${v}</button>`).join('')}</div></div></div>
 <p id="romsg" style="font-weight:700;min-height:1.4em"></p><div class="acts"><button data-act="rclear">${tr('Ryd')}</button><button data-act="close">${tr('Luk')}</button><button class="pri" data-act="rgo">${tr('Kør programmet')}</button></div>`);
 drawBot(0,0,false);
}
function drawBot(x,y,carry){const g=$('#rbot');if(!g)return;g.innerHTML=`<g transform="translate(${x*48+23},${y*48+23})"><rect x="-14" y="-12" width="28" height="24" rx="6" fill="#c9d3da" stroke="#1f2a2e"/><circle cx="-6" cy="-2" r="4" fill="#7ff0ff"/><circle cx="6" cy="-2" r="4" fill="#7ff0ff"/>${carry?'<circle cx="0" cy="-18" r="8" fill="#9aa0a6" stroke="#1f2a2e"/>':''}</g>`;}
function robotRun(){
 const steps=[];rob.prog.forEach(c=>{for(let k=0;k<c.n;k++)steps.push(c.c);});rob.tries++;let x=0,y=0,carry=false,i=0,done=false;
 $('#romsg').textContent='';
 const tick=()=>{if(!$('#rbot'))return;if(i>=steps.length){if(!done){$('#romsg').textContent=tr('Programmet er slut, men stenen er ikke ved fyret endnu. Ret programmet og prøv igen.');skill('robot',false);}return;}
  const c=steps[i++];
  if('udlr'.includes(c)){const nx=x+(c==='r')-(c==='l'),ny=y+(c==='d')-(c==='u');if(nx<0||ny<0||nx>5||ny>4){$('#romsg').textContent=tr('Bump! Robotten kørte ud over kanten.');sfx('creak');return;}
   x=nx;y=ny;drawBot(x,y,carry);if(RMAP[y][x]==='L'){$('#romsg').textContent=tr('Av! Robotten kørte ud i lavaen. Heldigvis kan den tåle lidt varme. Ret programmet.');sfx('zap');skill('robot',false);return;}}
  else if(c==='p'){if(RMAP[y][x]==='P'){carry=true;drawBot(x,y,carry);sfx('pick');}else{$('#romsg').textContent=tr('Der er ingen sten her at samle op.');return;}}
  else if(c==='o'){if(carry&&RMAP[y][x]==='G'){done=true;carry=false;drawBot(x,y,false);S.fyrLit=true;skill('robot',rob.tries<=2);if(rob.tries===1)stars('robot','Robotten ramte rigtigt første gang');sfx('win');
    $('#romsg').textContent=tr('Stenen er på plads! Vejrfyret drejer og lyser igen.');setTimeout(()=>{closeModal();checkMission();},1800);return;}else{$('#romsg').textContent=tr('Robotten lagde stenen det forkerte sted.');return;}}
  setTimeout(tick,380);};
 drawBot(0,0,false);setTimeout(tick,300);
}
Object.assign(ACT_EXTRA,{
 cwire:b=>{cir.on[+b.dataset.i]=!cir.on[+b.dataset.i];sfx('pick');renderCircuit();},cswitch:()=>{cir.sw=!cir.sw;sfx('zap');renderCircuit();},ctest:()=>circuitTest(),
 radd:b=>{const g=G(),c=b.dataset.c,last=rob.prog[rob.prog.length-1];if(g.chipMax&&rob.prog.length>=g.chipMax&&!(g.counts&&last&&last.c===c)){$('#romsg').textContent=tr('Robotten kan ikke huske flere klodser.');return;}
  if(g.counts&&last&&last.c===c)last.n++;else rob.prog.push({c,n:1});renderRobot();},
 rchip:b=>{const g=G(),i=+b.dataset.i,ch=rob.prog[i];if(g.counts){ch.n=ch.n>=5?0:ch.n+1;if(!ch.n)rob.prog.splice(i,1);}else rob.prog.splice(i,1);renderRobot();},
 rclear:()=>{rob.prog=[];renderRobot();},rgo:()=>robotRun()});
