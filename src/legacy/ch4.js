'use strict';
/* Kapitel 4: Gletsjeren – koordinater, negative tal og grafer, isolering, opdrift, vandets kredsløb */
CHAP[3].teaser='Tågen letter over gletsjeren mod nord. Her er der frost, is og en sø af smeltevand.';
CHAP[4]={title:'Gletsjeren',region:4,teaser:'',doneText:'Holdet har målt temperaturen, bygget en varm polarhytte og hentet en iskerne fra gletsjeren. Isen fortæller om klimaet for mange år siden.'};
function nearestOk(tx,ty,ok){let b=null,bd=99;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(ok(x,y)){const d=Math.hypot(x-tx,y-ty);if(d<bd){bd=d;b={x,y};}}return b;}
const okSnow=(x,y)=>reg[I(x,y)]===4&&(ter[I(x,y)]===T.SNOW||ter[I(x,y)]===T.GRASS);
const VARDE=nearestOk(21,18,okSnow),PHUT=nearestOk(31,17,okSnow),RAFT=nearestOk(21,13,okSnow);
const TARGETS=[[3,2],[6,1],[8,3]].map(([dx,dy])=>({dx,dy,...nearestOk(VARDE.x+dx,VARDE.y-dy,okSnow)})).map(t=>({...t,dx:t.x-VARDE.x,dy:VARDE.y-t.y}));
NOOBJ.push({...VARDE,r:1.2},{x:PHUT.x+1,y:PHUT.y+1,r:2.2},{...RAFT,r:1.2},...TARGETS.map(t=>({...t,r:.8})));
const TEMPS=[[-2,-3,-1,-4,-2,-5,-3],[1,0,2,-1,1,0,2],[4,3,5,2,4,3,5]];
HOOKS.start.push(s=>{s.ents.push({k:'varde',...VARDE},{k:'phut',...PHUT,w:2,h:2,built:false},{k:'raftsite',...RAFT});});
HOOKS.night.push(()=>{const p=E('phut');return p&&p.built?{b:14,name:'Polarhytten'}:null;});

/* ---------- ting på kortet ---------- */
KINDS.varde={use:()=>{const m=MIS[S.mission];if(m&&m.id==='temps')openTemps();else say('Ingrid','Varden er vores nulpunkt. Herfra måler vi alle afstande.');},
 draw:e=>at(e.x,e.y,c=>{shadow(c,24,43,14,4);[[24,38,12],[24,26,10],[24,15,8],[24,6,6]].forEach(([x,y,r])=>blob(c,x,y,r,'#6d7278','#c3c8cd'));label(c,tr('Varde'),24,-8,12);})};
KINDS.stake={draw:e=>at(e.x,e.y,c=>{shadow(c,24,43,6,2);c.fillStyle='#e5533d';c.fillRect(22,6,4,37);c.fillStyle='#fff';c.fillRect(22,14,4,6);c.fillRect(22,28,4,6);
 c.fillStyle='#fff';c.strokeStyle=OUT;c.beginPath();c.roundRect(28,6,10,20,3);c.fill();c.stroke();c.fillStyle='#e5533d';c.fillRect(31,14,4,10);label(c,e.lbl,24,-6,12);})};
KINDS.phut={use:e=>e.built?trySleep():MIS[S.mission]&&MIS[S.mission].id==='insul'?openInsul(e):say('Malik','Her skal vi bygge en polarhytte senere.'),block:e=>e.built,light:e=>e.built?2.2:0,draw:e=>at(e.x,e.y,c=>{const w=96,h=96;
 if(!e.built){c.setLineDash([8,6]);c.strokeStyle='#2d7dd2';c.lineWidth=3;c.strokeRect(3,3,w-6,h-6);c.setLineDash([]);label(c,tr('Polarhytte?'),w/2,-6,13);return;}
 c.fillStyle='rgba(10,30,60,.2)';c.beginPath();c.ellipse(w/2+6,h-8,w/2,16,0,0,7);c.fill();
 const g=c.createRadialGradient(w*.35,h*.3,6,w/2,h/2,w*.6);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#b9d3e3');c.fillStyle=g;c.strokeStyle=OUT;c.lineWidth=1.5;c.beginPath();c.moveTo(0,h-6);c.quadraticCurveTo(0,6,w/2,6);c.quadraticCurveTo(w,6,w,h-6);c.closePath();c.fill();c.stroke();
 c.strokeStyle='rgba(120,160,190,.6)';for(let y=26;y<h-6;y+=16){c.beginPath();c.moveTo(6,y);c.lineTo(w-6,y);c.stroke();}
 c.fillStyle='#4a3020';c.beginPath();c.roundRect(w/2-12,h-34,24,28,[12,12,0,0]);c.fill();c.fillStyle=S.dayT>DUSK?'#ffd36b':'#cfe6f2';c.fillRect(14,h-46,14,12);c.fillRect(w-28,h-46,14,12);
 c.fillStyle='#5a5f66';c.fillRect(w-26,0,8,16);if(Math.random()<.1)burst(e.x+1.55,e.y,'#e9ecef',1,1);label(c,tr('Polarhytte'),w/2,-6,13);})};
KINDS.raftsite={use:()=>openRaft(),draw:e=>at(e.x,e.y,c=>{shadow(c,24,40,16,4);
 if(S.raft){for(let i=0;i<5;i++){c.fillStyle=i%2?'#8b5a2b':'#a8733f';c.beginPath();c.roundRect(4,14+i*6,40,6,3);c.fill();}c.strokeStyle='#d9a86a';c.lineWidth=2;c.beginPath();c.moveTo(10,14);c.lineTo(10,44);c.moveTo(38,14);c.lineTo(38,44);c.stroke();label(c,tr('Flåde'),24,4,12);}
 else{c.fillStyle='#6b4423';c.fillRect(20,16,4,26);c.fillStyle='#e0b47a';c.fillRect(8,8,30,14);c.fillStyle='#1f2a2e';c.font='bold 11px sans-serif';c.textAlign='center';c.fillText(tr('Flåde?'),23,19);}})};

/* koordinatnet over sneen, mens opgaven står på */
HOOKS.tick.push(Object.assign(()=>{},{
 at:(x,y)=>{const m=MIS[S.mission];if(!m||m.id!=='coords'||!isOpen(x,y)||!okSnow(x,y))return null;if(x<VARDE.x||x>VARDE.x+10||y>VARDE.y||y<VARDE.y-8)return null;if(entAt(x,y))return null;
  return{k:'spot',tiles:[[x,y]],use:()=>placeStake(x,y)};},
 draw:list=>{const m=MIS[S.mission];if(!m||m.id!=='coords')return;list.push({y:-1e9,f:()=>{const o=VARDE;ctx.save();ctx.strokeStyle='rgba(45,125,210,.55)';ctx.lineWidth=1.5;
  for(let i=0;i<=10;i++){const X=(o.x+.5+i)*TS-camX;ctx.beginPath();ctx.moveTo(X,(o.y+.5-8)*TS-camY);ctx.lineTo(X,(o.y+.5)*TS-camY);ctx.stroke();}
  for(let j=0;j<=8;j++){const Y=(o.y+.5-j)*TS-camY;ctx.beginPath();ctx.moveTo((o.x+.5)*TS-camX,Y);ctx.lineTo((o.x+.5+10)*TS-camX,Y);ctx.stroke();}
  ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.fillStyle='#1d5c88';for(let i=1;i<=10;i++)ctx.fillText(i,(o.x+.5+i)*TS-camX,(o.y+.5)*TS-camY+18);
  ctx.textAlign='right';for(let j=1;j<=8;j++)ctx.fillText(j,(o.x+.5)*TS-camX-6,(o.y+.5-j)*TS-camY+5);ctx.restore();}});}}));

/* ---------- opgaver ---------- */
const felt=n=>n===1?tr('felt'):tr('felter');
const coordTxt=t=>S.grade>=4?`(${t.dx}, ${t.dy})`:`${t.dx} ${felt(t.dx)} ${tr('mod øst og')} ${t.dy} ${felt(t.dy)} ${tr('mod nord')}`;
MIS.push(
 {ch:4,id:'coords',who:'Ingrid',goal:()=>{const t=TARGETS[(S.stakes||[]).length];return t?`${tr('Sæt en måler')}: ${coordTxt(t)}`:'';},prog:()=>`${tr('Målere')}: ${(S.stakes||[]).length} ${tr('af')} 3 · ${tr('Tæl fra varden')}`,
  intro:()=>S.grade>=4?'Velkommen til gletsjeren! Vi skal sætte tre temperaturmålere op. Varden er nulpunktet. Det første tal er, hvor mange felter mod øst, og det andet er, hvor mange mod nord. Tæl langs de blå linjer og tryk på feltet.':'Velkommen til gletsjeren! Vi skal sætte tre temperaturmålere op. Start ved varden, og tæl felterne mod øst og mod nord. Tryk så på feltet.',
  start:()=>moveNpc('Ingrid',VARDE.x-.5,VARDE.y+1.5),done:()=>(S.stakes||[]).length>=3,ok:()=>unlock('koordinater'),
  hints:()=>{const t=TARGETS[(S.stakes||[]).length]||TARGETS[0];return[`Start ved varden. Gå ${t.dx} felter mod øst (til højre) og ${t.dy} felter mod nord (opad).`,'Tallene langs de blå linjer hjælper dig med at tælle.',S.grade>=4?'Det første tal går altid til højre, det andet går opad.':'Øst er til højre, og nord er opad.'];}},
 {ch:4,id:'temps',who:'Sora',goal:()=>tr('Find det bedste sted til et islager'),prog:()=>tr('Tryk på varden for at se målingerne'),
  intro:()=>'Målerne har målt temperaturen i en uge. Vi vil bygge et islager, hvor maden kan holde sig frossen. Det skal være et sted, hvor der altid er frost – under 0 grader. Tryk på varden for at se grafen.',
  done:()=>!!S.concepts.temperatur,
  hints:()=>['Frost betyder under 0 grader. Find den linje, der hele tiden er under 0.','Tal under 0 kaldes negative tal. −3 er koldere end −1.',S.grade>=5?'Forskellen fra −2 til 4 er 6 grader: 2 op til 0 og 4 videre.':'Den laveste linje er den koldeste.']},
 {ch:4,id:'insul',who:'Malik',goal:()=>tr('Byg en polarhytte, der er varm nok'),prog:()=>`${tr('Inde skal være mindst')} 15 °C`,
  intro:()=>`Her oppe er der ${fmt(G().pOut)} grader om natten. Polarhytten har en lille ovn, der giver 10 grader. Vi skal vælge de lag i væggene, der holder bedst på varmen, så der bliver mindst 15 grader inde. Hytten står ved den stiplede firkant.`,
  done:()=>{const p=E('phut');return p&&p.built;},ok:()=>unlock('isolering',{eq:S.insEq}),
  hints:()=>['Uld og mos har mange små luftlommer. Luft, der står stille, holder godt på varmen.',`Start ved ${fmt(G().pOut)} grader. Læg ovnens 10 grader til, og så hvert lag.`,'Prøv at bruge de lag, der giver mest.']},
 {ch:4,id:'raft',who:'Ingrid',goal:()=>tr('Byg en flåde og hent en iskerne'),prog:()=>`${tr('Du har')} ${S.inv.stamme} ${tr('stammer')}`,
  intro:()=>{const r=G().raft;return`På den anden side af smeltevandssøen kan vi bore en iskerne ud af gletsjeren. Vi skal bruge en flåde. Med udstyr vejer vi ${r.load} kg, og hver stamme kan bære ${r.cap} kg i vandet. Flåden ligger ved søens østbred.`;},
  done:()=>!!S.raft,ok:()=>{unlock('opdrift',{eq:S.raftEq});unlock('vandkreds');},
  hints:()=>{const r=G().raft;return[`Hver stamme bærer ${r.cap} kg. Hvor mange gange ${r.cap} skal der til for at nå ${r.load}?`,S.grade<=3?`Tæl i spring på ${r.cap}: ${[1,2,3,4,5,6].map(i=>i*r.cap).join(', ')}.`:`${r.load} ÷ ${r.cap} – og husk at runde op, så flåden ikke synker.`,r.pumice?'Pimpsten flyder, fordi den er fuld af luft. Hver blok bærer 8 kg ekstra.':'Fæld flere træer, hvis du mangler stammer.'];}}
);
CON.push(
 {ch:4,id:'koordinater',t:'Koordinater',txt:()=>S.grade>=4?tr('Et koordinatsæt som (3, 2) fortæller præcis, hvor noget er. Det første tal er, hvor langt man går til højre fra nulpunktet, og det andet er, hvor langt man går opad. Kort og GPS bruger samme idé.'):tr('Man kan beskrive et sted ved at sige, hvor langt man skal gå fra et fast punkt og i hvilken retning – fx 3 felter mod øst og 2 felter mod nord.'),
  svg:'<path d="M30 95V10M30 95h160" stroke="#1f2a2e" stroke-width="2"/>'+[1,2,3,4,5,6].map(i=>`<line x1="${30+i*25}" y1="95" x2="${30+i*25}" y2="15" stroke="#cde"/>`).join('')+'<circle cx="105" cy="45" r="6" fill="#e5533d"/><text x="112" y="40" font-size="13">(3, 2)</text>'},
 {ch:4,id:'temperatur',t:'Negative tal og temperatur',txt:()=>tr('Når det er koldere end 0 grader, bruger man negative tal: −1, −2, −3 … Jo længere fra 0 på minussiden, jo koldere er det. Vand fryser til is ved 0 grader. En graf viser, hvordan temperaturen ændrer sig fra dag til dag.'),
  svg:'<path d="M20 55h170" stroke="#1f2a2e" stroke-dasharray="4 3"/><text x="4" y="59" font-size="11">0</text><polyline points="25,70 50,75 75,65 100,82 125,70 150,90 175,78" fill="none" stroke="#2d7dd2" stroke-width="3"/><polyline points="25,30 50,38 75,22 100,45 125,30 150,38 175,22" fill="none" stroke="#e5533d" stroke-width="3"/>'},
 {ch:4,id:'isolering',t:'Isolering',txt:c=>`${tr('Varme vil altid strømme fra det varme mod det kolde. Isolering bremser varmen, så den bliver inde. Materialer med mange små luftlommer, som uld, mos og sne, isolerer godt.')} ${c.eq?tr('Din hytte')+': '+c.eq:''}`,
  svg:'<rect x="40" y="20" width="120" height="80" fill="#fbe3c8" stroke="#8b5a2b" stroke-width="10"/><rect x="52" y="32" width="96" height="56" fill="#ffd36b" opacity=".6"/><path d="M20 60h14M166 60h14" stroke="#2d7dd2" stroke-width="3"/>'},
 {ch:4,id:'opdrift',t:'Opdrift',txt:c=>`${tr('Vand skubber opad på alt, der ligger i det. Det kaldes opdrift. Træ og pimpsten er lettere end vand, så de flyder og kan bære en last. Er lasten tungere end det, flåden kan bære, synker den.')}${c.eq?' '+c.eq:''}`,
  svg:'<rect x="0" y="60" width="200" height="50" fill="#4aa8d8"/><rect x="50" y="48" width="100" height="16" rx="6" fill="#a8733f"/><path d="M100 104V70" stroke="#f2c230" stroke-width="5"/><path d="M92 76l8-10 8 10" fill="#f2c230"/>'},
 {ch:4,id:'vandkreds',t:'Vandets kredsløb',txt:()=>tr('Sneen på gletsjeren bliver til is. Isen smelter til vand, der løber ned i åen og ud i havet. Solen varmer havet, så vandet fordamper og bliver til skyer. Skyerne giver regn og sne – og så starter det forfra. Bobler i iskernen viser, hvordan luften var for mange år siden.'),
  svg:'<path d="M20 90L70 30l50 60z" fill="#eef4f8" stroke="#9fd3ea"/><rect x="120" y="85" width="80" height="25" fill="#4aa8d8"/><ellipse cx="150" cy="22" rx="28" ry="12" fill="#d9e6ef"/><path d="M175 75c10-20 10-35-5-45M60 20c30-20 60-10 70 0M95 88h25" stroke="#2d7dd2" stroke-width="2" fill="none" marker-end="url(#a)"/>'}
);

/* ---------- målere ---------- */
function placeStake(x,y){
 S.stakes=S.stakes||[];const t=TARGETS[S.stakes.length];if(!t)return;
 if(x===t.x&&y===t.y){S.stakes.push({x,y});addEnt({k:'stake',x,y,lbl:String.fromCharCode(65+S.stakes.length-1)});skill('koordinater',true);sfx('pick');burst(x+.5,y+.5,'#2d7dd2',10);
  say('Pip',S.stakes.length<3?`${tr(`Måler ${S.stakes.length} sidder fast!`)} ${tr('Næste')}: ${coordTxt(TARGETS[S.stakes.length])}.`:'Alle tre målere er sat op!');checkMission();}
 else{skill('koordinater',false);const dx=x-VARDE.x,dy=VARDE.y-y;say('Pip',S.grade>=4?`Det felt er (${dx}, ${dy}). Vi skal til (${t.dx}, ${t.dy}).`:`Det felt er ${dx} mod øst og ${dy} mod nord. Vi skal ${t.dx} mod øst og ${t.dy} mod nord.`);}
}
/* ---------- temperaturgraf ---------- */
function openTemps(){
 const g=G(),Wd=420,Hd=220,y0=110,sc=14,cols=['#2d7dd2','#2b9348','#e8833a'],nm=['A','B','C'];
 const lines=TEMPS.map((d,k)=>`<polyline points="${d.map((v,i)=>`${60+i*50},${y0-v*sc}`).join(' ')}" fill="none" stroke="${cols[k]}" stroke-width="4"/>${d.map((v,i)=>`<circle cx="${60+i*50}" cy="${y0-v*sc}" r="4" fill="${cols[k]}"/>${S.grade>=3?`<text x="${60+i*50}" y="${y0-v*sc-8}" font-size="10" text-anchor="middle">${fmt(v)}</text>`:''}`).join('')}<text x="${60+6*50+14}" y="${y0-d[6]*sc+4}" font-weight="700" fill="${cols[k]}">${nm[k]}</text>`).join('');
 const axis=[-5,-4,-3,-2,-1,0,1,2,3,4,5].map(v=>`<text x="34" y="${y0-v*sc+4}" font-size="11" text-anchor="end">${fmt(v)}</text><line x1="40" x2="${Wd-20}" y1="${y0-v*sc}" y2="${y0-v*sc}" stroke="${v===0?'#1f2a2e':'#eee'}" stroke-width="${v===0?2:1}"/>`).join('');
 const days=[...Array(7)].map((_,i)=>`<text x="${60+i*50}" y="${Hd-4}" font-size="11" text-anchor="middle">${tr('dag')} ${i+1}</text>`).join('');
 const task=g.temps==='diff'?tr('Vælg måleren, hvor der altid er frost. Hvor mange grader er der mellem den koldeste og den varmeste måling på den måler?'):tr('Vælg måleren, hvor der altid er frost (under 0 grader).');
 openModal('temps',`<h2>${tr('Temperaturen ved gletsjeren')}</h2><p>${task}</p><svg viewBox="0 0 ${Wd} ${Hd}" style="width:100%;background:#fff;border-radius:12px">${axis}${days}${lines}</svg>
 <div class="row" style="margin-top:8px">${nm.map((n,k)=>`<button data-act="tpick" data-k="${k}" style="border:3px solid ${cols[k]}">${tr('Måler')} ${n}</button>`).join('')}</div>
 ${g.temps==='diff'?`<div class="stepper"><span>${tr('Forskel')}:</span><button data-act="tdiff" data-d="-1">−</button><output id="tdo">${S.tdiff||0}</output><button data-act="tdiff" data-d="1">+</button><span>${tr('grader')}</span></div>`:''}
 <p id="tmsg" style="font-weight:700;min-height:1.4em"></p><div class="acts"><button class="pri" data-act="close">${tr('Luk')}</button></div>`);
}
function tempPick(k){
 const g=G(),ok=k===0;
 if(!ok){skill('temperatur',false);$('#tmsg').textContent=`${tr('Måler')} ${'ABC'[k]} ${tr('kommer over 0 grader nogle dage. Så smelter isen. Prøv en anden.')}`;return;}
 if(g.temps==='diff'){const d=Math.max(...TEMPS[0])-Math.min(...TEMPS[0]);if((S.tdiff||0)!==d){$('#tmsg').textContent=`${tr('Måler A er rigtig! Men tjek forskellen igen: fra')} ${fmt(Math.min(...TEMPS[0]))} ${tr('til')} ${fmt(Math.max(...TEMPS[0]))}.`;skill('temperatur',false);return;}}
 skill('temperatur',true);unlock('temperatur');sfx('win');$('#tmsg').textContent=tr('Rigtigt! Ved måler A er der frost hele ugen. Her bygger vi islageret.');setTimeout(()=>{closeModal();checkMission();},1800);
}
/* ---------- isolering ---------- */
const LAYERS=[['trae','Træ',3],['sne','Sne',4],['mos','Mos',5],['uld','Uld',7]];
let ins=null;
function openInsul(e){ins=ins||{sel:[]};ins.e=e;renderInsul();}
function renderInsul(){
 const g=G(),sum=ins.sel.reduce((a,i)=>a+LAYERS[i][2],0),inside=g.pOut+10+sum;
 const eq=S.grade===2?`${tr('Ude')}: ${fmt(g.pOut)} °C. ${tr('Inde')}: ${fmt(inside)} °C.`:`${fmt(g.pOut)} + 10${ins.sel.map(i=>' + '+LAYERS[i][2]).join('')} = ${fmt(inside)} °C`;
 openModal('insul',`<h2>${tr('Polarhytten')}</h2><p>${tr('Vælg op til')} ${g.pMax} ${tr('lag til væggene. Hvert lag holder på varmen.')} ${tr('Ovnen giver 10 grader.')}</p>
 <div class="row">${LAYERS.map(([k,n,v],i)=>`<button data-act="ilayer" data-i="${i}" class="${ins.sel.includes(i)?'on':''}" style="${ins.sel.includes(i)?'background:#2d7dd2;color:#fff':''}">${tr(n)} (+${v})</button>`).join('')}</div>
 <svg viewBox="0 0 300 170" style="width:100%;max-width:420px;margin-top:8px"><rect x="0" y="0" width="300" height="170" rx="12" fill="#dcecf6"/><text x="10" y="18" font-size="12" fill="#1d5c88">${tr('Ude')}: ${fmt(g.pOut)} °C ❄</text><rect x="40" y="26" width="220" height="134" fill="#fff3df"/>${ins.sel.map((i,k)=>`<rect x="${46+k*13}" y="${32+k*13}" width="${208-k*26}" height="${122-k*26}" fill="none" stroke="${['#a8733f','#ffffff','#5b8f45','#d9cfbd'][i]}" stroke-width="11"/>`).join('')}<rect x="132" y="118" width="36" height="26" rx="4" fill="#5a5f66"/><circle cx="150" cy="131" r="7" fill="#e8833a"/><text x="150" y="98" text-anchor="middle" font-size="26" font-weight="700" fill="${inside>=15?'#e8833a':'#2d7dd2'}">${fmt(inside)} °C</text></svg>
 <div class="eq" style="font-size:20px">${eq}</div>${WK.numberLine(g.pOut,[{v:10,label:'+10',col:'#e8833a'}].concat(ins.sel.map(i=>({v:LAYERS[i][2],label:'+'+LAYERS[i][2]}))),' °C')}<p id="imsg" style="font-weight:700;min-height:1.4em"></p>
 <div class="acts"><button data-act="close">${tr('Luk')}</button><button class="pri" data-act="ibuild" ${inside>=15?'':'disabled'}>${tr('Byg polarhytten')}</button></div>`);
}
/* ---------- flåden ---------- */
let raft=null;
function openRaft(){
 if(S.raft){say('Ingrid','Iskernen ligger trygt i islageret. Bobler af luft fra for længe siden er fanget i isen.');return;}
 const r=G().raft;raft=raft||{logs:0,pum:0,phase:'idle',t:0,pos:-1};if(raft.pos==null)raft.pos=-1;raft.phase='idle';raft.t=0;
 openModal('raft',`<h2>${tr('Flåden')}</h2><p>${tr('Holdet og udstyret vejer')} <b>${r.load} kg</b>. ${tr('Hver stamme bærer')} <b>${r.cap} kg</b>.${r.pumice?` ${tr('Pimpstensblokke bærer 8 kg hver.')} ${tr('Der er højst plads til')} ${r.maxLogs} ${tr('stammer')}.`:''} ${tr('Du har')} ${S.inv.stamme} ${tr('stammer')}.</p>
 <canvas id="raftcv" class="pz" style="height:220px"></canvas>
 <div class="stepper"><span style="min-width:110px">${IC.stamme} ${tr('Stammer')}</span><button data-act="rlog" data-d="-1">−</button><output>${raft.logs}</output><button data-act="rlog" data-d="1">+</button></div>
 ${r.pumice?`<div class="stepper"><span style="min-width:110px">${tr('Pimpsten')}</span><button data-act="rpum" data-d="-1">−</button><output>${raft.pum}</output><button data-act="rpum" data-d="1">+</button></div>`:''}
 <div class="stepper"><span style="min-width:110px">${tr('Kassen')}</span><div class="seg">${[[-1,'Venstre'],[0,'Midten'],[1,'Højre']].map(([v,n])=>`<button class="sm ${raft.pos===v?'on':''}" data-act="rpos" data-v="${v}">${tr(n)}</button>`).join('')}</div></div>
 <div class="eq" style="font-size:19px">${S.grade>=3?`${raft.logs} × ${r.cap}${r.pumice?` + ${raft.pum} × 8`:''} = ${raft.logs*r.cap+raft.pum*8} kg`:''}</div>${raft.logs?WK.groups(raft.logs,r.cap,{unit:'kg',col:'#9b6a3c',label:S.grade===2?Array(raft.logs).fill(r.cap).join(' + ')+` = ${raft.logs*r.cap} kg`:`${raft.logs} × ${r.cap} = ${raft.logs*r.cap} kg`}):''}
 <p id="rfmsg" style="font-weight:700;min-height:1.4em"></p><div class="acts"><button data-act="close">${tr('Luk')}</button><button class="pri" data-act="rafttest" ${raft.logs<1||raft.logs>S.inv.stamme?'disabled':''}>${tr('Sæt flåden i vandet')}</button></div>`);
 modalDraw=drawRaft;modalTick=dt=>{if(raft.phase!=='idle')raft.t+=dt;if(raft.phase==='go'&&raft.t>2.4){raft.phase='done';raftDone();}if(raft.phase==='sink'&&raft.t>2){raft.phase='idle';raft.t=0;}if(raft.phase==='tip'&&raft.t>2.6){raft.phase='idle';raft.t=0;}};
}
function drawRaft(){
 const cv=$('#raftcv');if(!cv||!raft)return;const dp=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.round(w*dp)){cv.width=Math.round(w*dp);cv.height=Math.round(h*dp);}
 const c=cv.getContext('2d'),r=G().raft;c.setTransform(dp,0,0,dp,0,0);const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#dff1fa');sky.addColorStop(1,'#f6fbfe');c.fillStyle=sky;c.fillRect(0,0,w,h);
 c.fillStyle='#eef4f8';c.beginPath();c.moveTo(w*.55,h*.55);c.lineTo(w*.75,h*.1);c.lineTo(w,h*.25);c.lineTo(w,h*.55);c.fill();
 const wl=h*.6;const cap=raft.logs*r.cap+raft.pum*8,ratio=cap?r.load/cap:2;
 let x=w*.25,sinkY=0;if(raft.phase==='go')x+=raft.t*w*.12;if(raft.phase==='sink')sinkY=raft.t*40;
 const sub=clamp(ratio,0,1.3)*14+sinkY+(raft.phase==='tip'?Math.min(1,raft.t)*30:0);
 const tl=R.raftTilt(cap,r.load,raft.pos),tilt=raft.phase==='tip'?tl.deg*Math.min(1,raft.t*1.4):raft.phase==='go'?tl.deg:tl.deg*.35; // v2: an off-centre box makes the raft lean – or tip over
 c.fillStyle='#4aa8d8';c.fillRect(0,wl,w,h-wl);
 const n=Math.max(1,raft.logs),RR=Math.min(15,(w*.5)/n/2),rw=n*RR*2;c.save();c.translate(x,wl-RR*.6+sub);c.rotate(tilt*Math.PI/180);
 for(let i=0;i<raft.logs;i++){const cx=-rw/2+RR+i*RR*2;c.fillStyle='#8b5a2b';c.beginPath();c.arc(cx,0,RR,0,7);c.fill();c.fillStyle='#d9a86a';c.beginPath();c.arc(cx,0,RR*.72,0,7);c.fill();c.strokeStyle='#a8733f';c.lineWidth=1.5;c.beginPath();c.arc(cx,0,RR*.4,0,7);c.stroke();}
 for(let i=0;i<raft.pum;i++){c.fillStyle='#e4ddd2';c.strokeStyle='#9c958c';c.beginPath();c.roundRect(-rw/2+i*20,-RR-14,18,14,3);c.fill();c.stroke();}
 c.save();c.translate(-30-raft.pos*14,-RR-80);c.scale(1.5,1.5);drawPerson(c,S.color,'#1f2a2e',1,0,0);c.restore();const bx=raft.pos*Math.max(0,rw/2-16)-11;c.fillStyle='#5a5f66';c.fillRect(bx,-RR-26,22,20);c.strokeStyle='#1f2a2e';c.lineWidth=1.5;c.strokeRect(bx,-RR-26,22,20);c.restore();
 c.fillStyle='rgba(74,168,216,.55)';c.fillRect(0,wl,w,h-wl);c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=2;c.beginPath();for(let X=0;X<w;X+=20){c.moveTo(X,wl+Math.sin(tNow*2+X)*2);c.lineTo(X+10,wl+Math.sin(tNow*2+X+1)*2);}c.stroke();
 if(S.grade>=3){label(c,`${tr('Last')}: ${r.load} kg`,x,30,14);label(c,`${tr('Flåden bærer')}: ${cap} kg`,x,50,14);}
}
function raftTest(){
 const r=G().raft,cap=R.raftCapacity(raft.logs,raft.pum,r.cap);if(raft.logs>S.inv.stamme){$('#rfmsg').textContent=tr('Du har ikke nok stammer.');return;}
 if(r.maxLogs&&raft.logs>r.maxLogs){$('#rfmsg').textContent=`${tr('Der er kun plads til')} ${r.maxLogs} ${tr('stammer på flåden.')}`;return;}
 raft.t=0;const tl=R.raftTilt(cap,r.load,raft.pos);if(cap>=r.load&&tl.tips){raft.phase='tip';sfx('splash');skill('opdrift',false);$('#rfmsg').textContent=tr('Flåden vippede rundt! Kassen står helt ude i siden. Flyt den ind på midten – eller giv flåden mere opdrift.');return;}
 if(cap>=r.load){raft.phase='go';sfx('splash');const minLogs=Math.ceil(r.load/r.cap);skill('opdrift',r.pumice?true:raft.logs===minLogs);if(!r.pumice&&raft.logs===minLogs)stars('raft','Præcis nok stammer til flåden');$('#rfmsg').textContent=tr('Den flyder! Af sted over søen …');}
 else{raft.phase='sink';sfx('splash');skill('opdrift',false);$('#rfmsg').textContent=`${tr('Plask! Flåden kan kun bære')} ${cap} kg, ${tr('men lasten vejer')} ${r.load} kg.`;}
}
function raftDone(){const r=G().raft;S.inv.stamme-=raft.logs;S.raft=true;
 const eq=S.grade>=3?`${raft.logs} × ${r.cap}${r.pumice?` + ${raft.pum} × 8`:''} = ${raft.logs*r.cap+raft.pum*8} kg ≥ ${r.load} kg.`:'';S.raftEq=eq;
 closeModal();say('Ingrid','I padlede over søen og borede en iskerne ud af gletsjeren! Isen er mange hundrede år gammel, og der er små luftbobler fanget indeni.');checkMission();}
Object.assign(ACT_EXTRA,{tpick:b=>tempPick(+b.dataset.k),tdiff:b=>{S.tdiff=Math.max(0,(S.tdiff||0)+(+b.dataset.d));$('#tdo').textContent=S.tdiff;},
 ilayer:b=>{const i=+b.dataset.i,g=G();const k=ins.sel.indexOf(i);if(k>=0)ins.sel.splice(k,1);else if(ins.sel.length<g.pMax)ins.sel.push(i);else{renderInsul();$('#imsg').textContent=`${tr('Der er kun plads til')} ${g.pMax} ${tr('lag.')}`;return;}renderInsul();},
 ibuild:()=>{const g=G(),sum=ins.sel.reduce((a,i)=>a+LAYERS[i][2],0),inside=g.pOut+10+sum;if(inside<15)return;const e=ins.e;e.built=true;rebuildGrid();
  const eq=`${fmt(g.pOut)} + 10${ins.sel.map(i=>' + '+LAYERS[i][2]).join('')} = ${fmt(inside)} °C`;skill('isolering',true);closeModal();sfx('win');burst(e.x+1,e.y+1,'#ffffff',20,2);
  say('Malik',`Polarhytten er varm og lun: ${fmt(inside)} grader inde! Her kan vi sove, når vi arbejder ved gletsjeren.`);S.insEq=eq;checkMission();},
 rlog:b=>{raft.logs=Math.max(0,raft.logs+(+b.dataset.d));openRaft();},rpos:b=>{raft.pos=+b.dataset.v;raft.phase='idle';openRaft();},rpum:b=>{raft.pum=clamp(raft.pum+(+b.dataset.d),0,R.MAX_PUMICE);openRaft();},rafttest:()=>raftTest()});
