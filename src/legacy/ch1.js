'use strict';
/* Kapitel 1: Stranden – areal, omkreds, gange, tidevand, belastning, verdenshjørner */
Object.assign(GR[2],{k:2,hutMin:6,shells:6,P:12,foldMin:8,por:2,out:4,W:40,base:180});
Object.assign(GR[3],{k:4,hutMin:12,shells:10,P:16,foldMin:15,por:3,out:3,W:60,base:240});
Object.assign(GR[4],{k:6,hutMin:20,shells:12,P:20,foldMin:24,por:3,out:2,W:80,base:240});
Object.assign(GR[5],{k:8,hutMin:30,shells:15,P:24,foldMin:35,por:4,out:-3,W:120,base:240});
CHAP[1]={title:'Stranden',region:1,doneText:'Du har bygget en hytte, en bro over åen og en fold til gederne. Forskerholdet har et sted at bo.',
 teaser:''};

/* ---------- ting på kortet ---------- */
KINDS.tent={use:()=>trySleep(),draw:e=>at(e.x,e.y,c=>{shadow(c,24,43,24,6);const g=c.createLinearGradient(0,4,48,42);g.addColorStop(0,'#f39a4f');g.addColorStop(1,'#c9652a');
 c.fillStyle=g;c.strokeStyle=OUT;c.lineWidth=1.5;c.beginPath();c.moveTo(1,42);c.lineTo(24,3);c.lineTo(47,42);c.closePath();c.fill();c.stroke();
 c.fillStyle='#7a3a16';c.beginPath();c.moveTo(17,42);c.lineTo(24,20);c.lineTo(31,42);c.fill();c.strokeStyle='#6b4423';c.beginPath();c.moveTo(24,3);c.lineTo(24,-2);c.stroke();})};
KINDS.saw={use:()=>openSaw(),draw:e=>at(e.x,e.y,c=>{shadow(c,24,43,19,5);c.strokeStyle='#5b3b22';c.lineWidth=4;c.beginPath();c.moveTo(8,42);c.lineTo(22,18);c.moveTo(22,42);c.lineTo(8,18);c.moveTo(28,42);c.lineTo(42,18);c.moveTo(42,42);c.lineTo(28,18);c.stroke();
 const g=c.createLinearGradient(0,14,0,26);g.addColorStop(0,'#a8733f');g.addColorStop(1,'#6b4423');c.fillStyle=g;c.beginPath();c.roundRect(3,15,42,11,4);c.fill();c.strokeStyle=OUT;c.lineWidth=1.3;c.stroke();
 c.fillStyle='#e0b47a';c.beginPath();c.ellipse(45,20.5,3,5.5,0,0,7);c.fill();c.stroke();c.fillStyle='#c9ced3';c.beginPath();c.moveTo(16,15);c.lineTo(22,15);c.lineTo(20,-2);c.lineTo(17,-2);c.fill();c.fillStyle='#e5533d';c.fillRect(15,-6,8,5);label(c,tr('Savbuk'),24,-12,12);})};
KINDS.sign={use:()=>openBridge(),draw:e=>at(e.x,e.y,c=>{shadow(c,24,42,8,3);c.fillStyle='#6b4423';c.fillRect(22,18,4,24);c.fillStyle='#e0b47a';c.strokeStyle='#8b5a2b';c.lineWidth=2;c.beginPath();c.roundRect(5,4,38,19,3);c.fill();c.stroke();
 c.fillStyle='#1f2a2e';c.font='bold 12px sans-serif';c.textAlign='center';c.fillText(tr('BRO?'),24,18);})};
KINDS.bridge={walk:true,flat:true,draw:e=>at(e.x,e.y,c=>{const w=(e.w||2)*48;c.fillStyle='rgba(0,0,0,.25)';c.fillRect(-4,10,w+8,40);
 for(let x=-6;x<w+6;x+=12){c.fillStyle=(x/12)%2?'#d9a86a':'#cf9c5f';c.fillRect(x,6,12,38);c.strokeStyle='#8b5a2b';c.lineWidth=1.5;c.strokeRect(x,6,12,38);}
 c.fillStyle='#6b4423';c.fillRect(-8,2,w+16,6);c.fillRect(-8,42,w+16,6);[-8,w/2-3,w+2].forEach(x=>{c.fillRect(x,-4,6,12);c.fillRect(x,38,6,12);});})};
KINDS.fire={use:()=>say('Pip',`Bålet bruger 2 stammer brænde hver nat. Du har ${S.inv.stamme} stammer.`),light:()=>S.dayT>DUSK-20?3.8+Math.sin(tNow*9)*.12:0,
 draw:e=>at(e.x,e.y,c=>{for(let a=0;a<8;a++){blob(c,24+Math.cos(a*.785)*13,32+Math.sin(a*.785)*7,4.2,'#6d7278','#b7bcc2');}
  c.fillStyle='#5b3b22';c.save();c.translate(24,31);c.rotate(.5);c.fillRect(-10,-2,20,4);c.rotate(-1);c.fillRect(-10,-2,20,4);c.restore();
  if(S.dayT>DUSK-20){const f=Math.sin(tNow*12)*2;c.fillStyle='#e8833a';c.beginPath();c.moveTo(15,31);c.quadraticCurveTo(24,4+f,33,31);c.fill();c.fillStyle='#ffd36b';c.beginPath();c.moveTo(19,31);c.quadraticCurveTo(24,14-f,29,31);c.fill();
   if(Math.random()<.15)burst(e.x+.5,e.y+.3,'#ffb347',1,1.5);}})};
KINDS.hut={use:e=>e.built?trySleep():deliver(e),block:e=>e.built,light:e=>e.built?2.4:0,draw:e=>drawHut(e)};
KINDS.fold={flat:true,block:()=>false,draw:e=>at(e.x,e.y,c=>{const w=e.w*48,h=e.h*48;c.fillStyle='rgba(210,230,150,.25)';c.fillRect(0,0,w,h);
 c.strokeStyle='#8b5a2b';c.lineWidth=3.5;c.strokeRect(2,4,w-4,h-6);c.lineWidth=2;c.strokeRect(2,14,w-4,h-16);
 c.fillStyle='#6b4423';for(let x=0;x<=e.w;x++){c.fillRect(x*48-3,-4,6,14);c.fillRect(x*48-3,h-10,6,14);}for(let y=0;y<=e.h;y++){c.fillRect(-3,y*48-6,6,14);c.fillRect(w-3,y*48-6,6,14);}})};
function drawHut(h){
 at(h.x,h.y,c=>{const w=h.w*48,hh=h.h*48;
  if(!h.built){c.fillStyle='rgba(90,160,220,.22)';c.fillRect(2,2,w-4,hh-4);c.setLineDash([8,6]);c.strokeStyle='#fff';c.lineWidth=3;c.strokeRect(3,3,w-6,hh-6);c.setLineDash([]);
   const piles=Math.ceil(h.got/h.need*h.w*h.h);for(let i=0;i<piles;i++){const x=(i%h.w)*48,y=((i/h.w)|0)*48;c.fillStyle='#d9a86a';c.strokeStyle='#8b5a2b';c.lineWidth=1.5;for(let k=0;k<3;k++){c.fillRect(x+8,y+14+k*7,32,6);c.strokeRect(x+8,y+14+k*7,32,6);}}
   label(c,`${h.got} / ${h.need} ${tr('brædder')}`,w/2,-8,17);return;}
  c.fillStyle='rgba(10,30,20,.25)';c.fillRect(8,12,w,hh);
  const g=c.createLinearGradient(0,14,0,hh);g.addColorStop(0,'#b07c46');g.addColorStop(1,'#87592f');c.fillStyle=g;c.fillRect(0,14,w,hh-14);c.strokeStyle='rgba(60,35,15,.5)';c.lineWidth=2;for(let y=24;y<hh;y+=10){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}
  c.strokeStyle=OUT;c.lineWidth=1.5;c.strokeRect(0,14,w,hh-14);
  const rg=c.createLinearGradient(0,-14,0,hh*.55);rg.addColorStop(0,'#8cc260');rg.addColorStop(1,'#4f8238');c.fillStyle=rg;c.beginPath();c.moveTo(-8,hh*.55);c.lineTo(w*.15,-16);c.lineTo(w*.85,-16);c.lineTo(w+8,hh*.55);c.closePath();c.fill();c.stroke();
  c.strokeStyle='rgba(40,80,30,.5)';for(let x=8;x<w;x+=9){c.beginPath();c.moveTo(x,hh*.5);c.lineTo(x+2,hh*.5-6);c.stroke();}
  for(let x=10;x<w-8;x+=26){c.fillStyle='#f3d34a';c.beginPath();c.arc(x+hash(x,h.y,1)*10,-6+hash(x,h.x,2)*hh*.4,2,0,7);c.fill();}
  c.fillStyle='#4a3020';c.beginPath();c.roundRect(w/2-11,hh-30,22,30,[10,10,0,0]);c.fill();c.stroke();
  const nt=S.dayT>DUSK;c.fillStyle=nt?'#ffd36b':'#cfe6f2';[[12,hh-32],[w-30,hh-32]].forEach(([x,y],i)=>{if(i&&w<110)return;c.fillRect(x,y,18,14);c.strokeRect(x,y,18,14);c.beginPath();c.moveTo(x+9,y);c.lineTo(x+9,y+14);c.stroke();});
  if(E('lamp')&&nt){const g2=c.createRadialGradient(w/2,hh,4,w/2,hh,80);g2.addColorStop(0,'rgba(255,220,120,.35)');g2.addColorStop(1,'rgba(255,220,120,0)');c.fillStyle=g2;c.fillRect(w/2-80,hh-80,160,160);}
  label(c,tr('Hytte'),w/2,-24,13);});
}
HOOKS.night.push(()=>{const h=E('hut');return h&&h.built?{b:12,name:'Hytten'}:null;});
HOOKS.morning.push(()=>{if(E('fold')){S.inv.maelk+=3;floater(S.px,S.py-1,'+3 '+tr('mælk'));return tr('Gederne gav 3 portioner mælk.');}});

/* ---------- byggemenu ---------- */
BUILDS.hut={label:'Hytte',size:true,max:8,show:()=>true,avail:()=>{const h=E('hut');return !h||!h.built;},suggest:()=>MIS[S.mission]&&MIS[S.mission].id==='hutplan',
 info:(r,ri)=>{const g=G(),cost=ri.a+ri.p;let html=`<div>${tr('Gulv')}: ${aTxt(r)}. ${tr('Vægge')}: ${pTxt(r)}.</div><div>${tr('Hytten koster')} <b>${ri.a} + ${ri.p} = ${cost} ${tr('brædder')}</b>.</div>`;
  if(ri.bad)html+=`<div class="bad">${ri.bad} ${tr('felter er optaget (røde). Flyt firkanten.')}</div>`;
  if(ri.a<g.hutMin)html+=`<div class="bad">${tr('Gulvet skal være mindst')} ${g.hutMin} ${tr('felter')}.</div>`;
  if(r.w<2||r.h<2)html+=`<div class="bad">${tr('Hytten skal være mindst 2 felter bred.')}</div>`;
  const can=!ri.bad&&ri.a>=g.hutMin&&r.w>=2&&r.h>=2;if(can)html+=`<div class="ok">${tr('Tegningen er god!')}</div>`;return{html,can};},
 place:(r,ri)=>{const old=E('hut');if(old&&!old.built){S.inv.braedt+=old.got;delEnt(old);}
  addEnt({k:'hut',x:r.x,y:r.y,w:r.w,h:r.h,need:ri.a+ri.p,got:0,built:false});say('Pip',`${tr('Byggepladsen er klar. Hytten skal bruge')} ${ri.a+ri.p} ${tr('brædder. Tryk på byggepladsen for at aflevere brædder.')}`);}};
BUILDS.fire={label:'Bål',show:()=>true,avail:()=>!E('fire'),cost:()=>'Et bål koster 3 sten.',
 info:(r,ri)=>({html:ri.bad?`<div class="bad">${tr('Feltet er optaget.')}</div>`:S.inv.sten<3?`<div class="bad">${tr('Et bål koster 3 sten. Du har')} ${S.inv.sten}.</div>`:`<div class="ok">${tr('Bålet kan stå her. Det koster 3 sten og bruger 2 stammer hver nat.')}</div>`,can:!ri.bad&&S.inv.sten>=3}),
 place:r=>{S.inv.sten-=3;addEnt({k:'fire',x:r.x,y:r.y});say('Pip','Bålet er bygget! Om natten bruger det 2 stammer brænde og giver 6 grader mere varme.');}};
BUILDS.fold={label:'Fold',size:true,max:10,edge:'#8b5a2b',show:()=>true,avail:()=>MIS[S.mission]&&MIS[S.mission].id==='fold'&&!E('fold'),suggest:()=>MIS[S.mission]&&MIS[S.mission].id==='fold',
 info:(r,ri)=>{const g=G();let html=`<div>${tr('Plads')}: ${aTxt(r)}. ${tr('Hegn')}: ${pTxt(r).replace('kanter',tr('stykker'))}.</div><div>${tr('Du har')} <b>${g.P} ${tr('hegnsstykker')}</b>, ${tr('og gederne skal have mindst')} <b>${g.foldMin} ${tr('felter')}</b>.</div>`;
  if(ri.bad)html+=`<div class="bad">${ri.bad} ${tr('felter er optaget (røde). Flyt firkanten.')}</div>`;
  if(ri.p>g.P)html+=`<div class="bad">${tr('Folden kræver')} ${ri.p} ${tr('hegnsstykker. Du har kun')} ${g.P}.</div>`;
  if(ri.a<g.foldMin)html+=`<div class="bad">${tr('Der er kun plads til')} ${ri.a} ${tr('felter. Gederne skal have mindst')} ${g.foldMin}.</div>`;
  const can=!ri.bad&&ri.p<=g.P&&ri.a>=g.foldMin;if(can)html+=`<div class="ok">${tr('Det passer!')}</div>`;return{html,can};},
 place:(r,ri)=>{const g=G();addEnt({k:'fold',x:r.x,y:r.y,w:r.w,h:r.h});const mx=Math.floor(g.P/4)*Math.ceil(g.P/4);
  goats.forEach((gt,i)=>{gt.x=r.x+.5+(i%r.w);gt.y=r.y+.5+Math.min(r.h-1,(i/r.w|0));gt.tx=0;});skill('omkreds',ri.a===mx);
  if(ri.a===mx&&ri.p===g.P)stars('fold','Den største fold for hegnet');
  say('Sora',`${tr('Tak! Gederne har nu')} ${ri.a} ${tr('felter at gå på. Hver morgen giver de os mælk.')}`);}};

/* ---------- opgaver ---------- */
function hutExample(min){let best=null;for(let w=1;w<=8;w++)for(let h=w;h<=8;h++)if(w*h>=min&&(!best||w*h+2*(w+h)<best.c))best={w,h,c:w*h+2*(w+h)};return best;}
MIS.push(
 {ch:1,id:'trees',who:'Ingrid',goal:()=>tr('Gå mod nord og fæld 3 træer'),prog:()=>`${tr('Træer fældet')}: ${Math.min(S.stats.chopped,3)} ${tr('af')} 3`,
  intro:()=>'Hej, forsker! Jeg hedder Ingrid og er geolog. Vi skal bruge træ. Der står træer mod nord – se på kompasset, N betyder nord. Gå derop og fæld 3 træer.',
  done:()=>S.stats.chopped>=3,ok:()=>unlock('kompas'),
  hints:()=>['Kompasset øverst til højre viser nord. Nord er opad på kortet.','Træerne står lige nord for lejren. Tryk på et træ, så går du derhen og fælder det.']},
 {ch:1,id:'hutplan',who:'Malik',goal:()=>`${tr('Tegn en hytte med mindst')} ${G().hutMin} ${tr('felter gulv')}`,prog:()=>tr('Tryk på Byg og vælg Hytte'),
  intro:()=>`Flot! Jeg er Malik, ingeniør. Nu skal vi have et sted at sove. Tryk på Byg, vælg Hytte, og tegn et gulv på mindst ${G().hutMin} felter. Gulvet koster et bræt for hvert felt, og væggene et bræt for hver kant hele vejen rundt.`,
  done:()=>!!E('hut'),ok:()=>{const h=E('hut');unlock('areal',{w:h.w,h:h.h,a:h.w*h.h});},
  hints:()=>{const e=hutExample(G().hutMin);return['Tryk på Byg-knappen, og vælg Hytte. Træk så en firkant på græsset.',S.grade===2?`Tæl felterne i firkanten. Der skal være mindst ${G().hutMin}.`:`Et gulv på ${e.w} gange ${e.h} felter er ${e.w*e.h} felter. Det er nok!`,'Felterne bliver røde, hvis der står et træ eller en sten i vejen.'];}},
 {ch:1,id:'hutbuild',who:'Malik',goal:()=>tr('Sav brædder og byg hytten'),prog:()=>{const h=E('hut');return h?`${tr('Brædder leveret')}: ${h.got} ${tr('af')} ${h.need}`:'';},
  intro:()=>`Fin tegning! Hytten skal bruge ${E('hut').need} brædder. På savbukken bliver hver stamme til ${G().k} brædder. Hvor mange stammer skal du save? Bring så brædderne til byggepladsen.`,
  done:()=>{const h=E('hut');return h&&h.built;},
  hints:()=>{const g=G(),h=E('hut'),need=h?h.need-h.got-S.inv.braedt:0,logs=Math.ceil(Math.max(0,need)/g.k);
   const a=[`Hytten mangler ${Math.max(0,need)} brædder mere, end du har. Hver stamme giver ${g.k} brædder.`,`Tæl i spring på ${g.k}: ${[1,2,3,4,5].map(i=>i*g.k).join(', ')} … Hvornår når du op over ${Math.max(0,need)}?`];
   if(S.grade<=3||(S.hint.hutbuild||0)>3||lvl('gange')<0)a.push(`Du skal save ${logs} stammer. Fæld flere træer, hvis du mangler.`);a.push('Når du har brædderne, så tryk på byggepladsen for at aflevere dem.');return a;}},
 {ch:1,id:'shells',who:'Sora',goal:()=>`${tr('Saml')} ${G().shells} ${tr('skaller ved lavvande')}`,prog:()=>`${tr('Skaller')}: ${Math.min(S.stats.shells,G().shells)} ${tr('af')} ${G().shells}`,
  intro:()=>`Hej, jeg er Sora, biolog. Havet trækker sig tilbage to gange i døgnet. Ved lavvande kommer det våde sand frem mod syd, og der ligger skaller. Kan du samle ${G().shells} til mig?`,
  done:()=>S.stats.shells>=G().shells,ok:()=>unlock('tidevand'),
  hints:()=>['Se på tidevandet øverst til venstre. Ved lavvande er sandet tørt langs sydkysten.','Skallerne ligger på det våde sand. Når vandet stiger, bliver de dækket – så skynd dig!','Hvis vandet er højt, kan du fælde træer imens. Det bliver lavvande igen om lidt.']},
 {ch:1,id:'bridge',who:'Ingrid',goal:()=>tr('Byg en bro over åen ved skiltet'),prog:()=>`${tr('Du har')} ${S.inv.sten} ${tr('sten og')} ${S.inv.braedt} ${tr('brædder')}`,
  intro:()=>'På den anden side af åen mod øst er der flere bær – og vilde geder! Byg en bro ved skiltet. En god ingeniør tester altid en model, før den rigtige bro bygges.',
  done:()=>!!E('bridge'),ok:()=>unlock('belastning'),
  hints:()=>['Skiltet står ved åen, øst for lejren. Tryk på det for at bygge en model af broen.','Jo længere et stykke bro er uden støtte, jo mindre kan det bære. Prøv en støttepille i åen.','Et skråstag under broen laver en trekant. Trekanter er stærke!','Du skal bruge sten til piller og brædder til broen. Saml sten ved klipperne mod vest.']},
 {ch:1,id:'fold',who:'Sora',goal:()=>`${tr('Byg en fold på mindst')} ${G().foldMin} ${tr('felter')}`,prog:()=>`${tr('Du har')} ${G().P} ${tr('hegnsstykker')}`,
  intro:()=>`Gederne kunne give os mælk. De skal have en fold med mindst ${G().foldMin} felter, men vi har kun ${G().P} hegnsstykker. Hvert stykke hegn dækker én kant af et felt. Tryk på Byg og vælg Fold.`,
  done:()=>!!E('fold'),ok:()=>{const f=E('fold');unlock('omkreds',{w:f.w,h:f.h,p:2*(f.w+f.h)});},
  hints:()=>['Hegnet skal gå hele vejen rundt om folden. Hvert stykke hegn er én kant af et felt.','Prøv forskellige firkanter med samme hegn. Hvilken giver mest plads?','En fold, der er næsten kvadratisk, giver mest plads for det samme hegn.']}
);

/* ---------- feltdagbog ---------- */
CON.push(
 {ch:1,id:'kompas',t:'Verdenshjørner',txt:c=>tr('Nord, øst, syd og vest er de fire verdenshjørner. På kortet er nord altid opad. Et kompas viser, hvor nord er, så man kan finde vej – også i tåge.')+(S.grade>=4?' '+tr('Imellem dem ligger fx nordøst og sydvest.'):''),
  svg:'<circle cx="100" cy="55" r="42" fill="#fff" stroke="#1f2a2e" stroke-width="3"/><path d="M100 18l9 37h-18z" fill="#e5533d"/><path d="M100 92l9-37h-18z" fill="#8a8f96"/><text x="94" y="14" font-size="14" font-weight="700">N</text><text x="94" y="108" font-size="14" font-weight="700">S</text><text x="148" y="60" font-size="14" font-weight="700">Ø</text><text x="42" y="60" font-size="14" font-weight="700">V</text>'},
 {ch:1,id:'areal',t:'Areal',txt:c=>`${tr('Areal er, hvor meget plads noget fylder. Gulvet i din hytte fylder')} ${c.a} ${tr('felter. Du kan tælle felterne ét for ét')}`+(S.grade>=3?` – ${tr('eller gange bredden med længden')}: ${c.w} × ${c.h} = ${c.a}.`:'.'),
  svg:'<g fill="#86b35c" stroke="#fff" stroke-width="2">'+[0,1,2,3].map(x=>[0,1,2].map(y=>`<rect x="${52+x*24}" y="${18+y*24}" width="24" height="24"/>`).join('')).join('')+'</g><text x="100" y="106" font-size="14" text-anchor="middle">4 × 3 = 12</text>'},
 {ch:1,id:'gange',t:'Lige store grupper',txt:c=>`${tr('Hver stamme blev til')} ${c.k} ${tr('brædder på savbukken. Når alle grupper er lige store, kan man lægge sammen igen og igen')}: ${c.k} + ${c.k} + ${c.k} = ${3*c.k}.`+(S.grade>=3?` ${tr('Det er det samme som at gange')}: 3 × ${c.k} = ${3*c.k}.`:''),
  svg:[0,1,2].map(i=>`<rect x="16" y="${14+i*32}" width="50" height="20" rx="8" fill="#8b5a2b"/><path d="M74 ${24+i*32}h14" stroke="#1f2a2e" stroke-width="3"/>`+[0,1,2,3].map(j=>`<rect x="${96+j*24}" y="${16+i*32}" width="20" height="14" fill="#d9a86a" stroke="#8b5a2b"/>`).join('')).join('')},
 {ch:1,id:'tidevand',t:'Tidevand',txt:()=>tr('Havet stiger og falder cirka to gange i døgnet. Det kaldes tidevand. Det er især Månens tyngdekraft, der trækker i havet. Ved lavvande kommer stranden frem, og man kan finde skaller.'),
  svg:'<circle cx="160" cy="26" r="14" fill="#f4f1d0" stroke="#c9c39a"/><path d="M0 70q25-12 50 0t50 0 50 0 50 0v40H0z" fill="#4aa8d8"/><path d="M0 52q25-12 50 0t50 0 50 0 50 0" fill="none" stroke="#2a6f97" stroke-width="2" stroke-dasharray="5 4"/>'},
 {ch:1,id:'belastning',t:'Belastning og støtte',txt:()=>tr('Når noget tungt kører over en bro, trykker det nedad. Det kaldes belastning. Jo længere et stykke bro er uden støtte, jo mindre kan det bære. Støttepiller gør stykkerne kortere, og skråstag laver trekanter, som er meget stærke.'),
  svg:'<rect x="0" y="40" width="30" height="70" fill="#7cab55"/><rect x="170" y="40" width="30" height="70" fill="#7cab55"/><rect x="0" y="80" width="200" height="30" fill="#4aa8d8"/><rect x="30" y="36" width="140" height="8" fill="#d9a86a" stroke="#8b5a2b"/><rect x="94" y="44" width="12" height="66" fill="#8a8f96"/><path d="M30 44L65 72 100 44M100 44l35 28 35-28" fill="none" stroke="#8b5a2b" stroke-width="3"/><path d="M100 8v20" stroke="#f2c230" stroke-width="5"/><path d="M92 22l8 10 8-10" fill="#f2c230"/>'},
 {ch:1,id:'omkreds',t:'Omkreds',txt:c=>`${tr('Omkreds er længden hele vejen rundt om en figur. Din fold er')} ${c.w} ${tr('gange')} ${c.h} ${tr('felter, så hegnet er')} ${c.w} + ${c.h} + ${c.w} + ${c.h} = ${c.p} ${tr('stykker langt. Med det samme hegn får man mest plads, når folden er tæt på et kvadrat.')}`,
  svg:'<rect x="40" y="20" width="72" height="72" fill="#cfe3a8" stroke="#8b5a2b" stroke-width="5" stroke-dasharray="14 4"/><rect x="128" y="38" width="48" height="36" fill="#cfe3a8" stroke="#8b5a2b" stroke-width="5" stroke-dasharray="14 4"/>'}
);

/* ---------- savbukken ---------- */
let sawN=1;
function openSaw(){
 sawN=clamp(sawN,S.inv.stamme?1:0,S.inv.stamme);const k=G().k,h=E('hut');
 let need='';if(h&&!h.built){need=`<p>${tr('Hytten mangler')} <b>${h.need-h.got}</b> ${tr('brædder. Du har')} <b>${S.inv.braedt}</b> ${tr('brædder i forvejen.')}</p>`;}
 const eq=sawN===0?'':(S.grade===2?Array(sawN).fill(k).join(' + ')+` = ${sawN*k} ${tr('brædder')}`:`${sawN} × ${k} = ${sawN*k} ${tr('brædder')}`);
 const logs=Array.from({length:sawN},()=>`<div class="logrow">${IC.stamme}<span style="margin:0 6px">→</span>${'<span class="plank"></span>'.repeat(k)}</div>`).join('');
 openModal('saw',`<h2>${tr('Savbukken')}</h2><p>${tr('Hver stamme bliver til')} <b>${k} ${tr('brædder')}</b>. ${tr('Du har')} <b>${S.inv.stamme}</b> ${tr('stammer')}.</p>${need}
 ${S.inv.stamme?`<div class="stepper"><button data-act="sawm" aria-label="−">−</button><output>${sawN}</output><button data-act="sawp" aria-label="+">+</button><span>${tr('stammer')}</span></div>
 <div class="logs">${logs}</div><div class="eq">${eq}</div>`:`<p><b>${tr('Du har ingen stammer.')}</b> ${tr('Fæld nogle træer først.')}</p>`}
 <div class="acts"><button data-act="close">${tr('Luk')}</button><button class="pri" data-act="sawgo" ${sawN<1?'disabled':''}>${tr('Sav!')}</button></div>`);
}
function doSaw(){
 const k=G().k,n=sawN;if(n<1||n>S.inv.stamme)return;const h=E('hut');
 const before=S.inv.braedt;S.inv.stamme-=n;S.inv.braedt+=n*k;sfx('chop');burst(S.px,S.py-.3,'#d9a86a',14);
 floater(S.px,S.py-1,`+${n*k} ${tr('brædder')}`);
 if(n>=2)unlock('gange',{k});
 if(h&&!h.built){const miss=h.need-h.got;if(before<miss&&S.inv.braedt>=miss){const exact=S.inv.braedt-miss<k;skill('gange',exact);if(exact)stars('saw','Præcis nok brædder til hytten');}}
 closeModal();checkMission();
}
function deliver(h){
 const give=Math.min(S.inv.braedt,h.need-h.got);
 if(!give){say('Pip',`${tr('Du har ingen brædder. Hytten mangler')} ${h.need-h.got}. ${tr('Sav stammer på savbukken.')}`);return;}
 S.inv.braedt-=give;h.got+=give;sfx('chop');floater(h.x+h.w/2,h.y,`+${give} ${tr('brædder')}`);
 if(h.got>=h.need){h.built=true;rebuildGrid();sfx('win');burst(h.x+h.w/2,h.y+h.h/2,'#f3d34a',24,2);
  if(S.px>=h.x&&S.px<h.x+h.w&&S.py>=h.y&&S.py<h.y+h.h){S.py=h.y+h.h+.5;if(!walkable(Math.floor(S.px),Math.floor(S.py))){S.px=h.x-.5;S.py=h.y+.5;}}
  say('Malik','Hytten er færdig! Den holder meget bedre på varmen end teltet.');}
 else say('Pip',`${tr('Hytten mangler')} ${h.need-h.got} ${tr('brædder endnu.')}`);
 checkMission();save();
}

/* ---------- broen ---------- */
let bridgeUI=null;
const BR=()=>{S.br=S.br||{pillars:[],braces:[],tested:null,fails:0,tests:0};return S.br;};
function spans(p){const s=[0,...p.slice().sort((a,b)=>a-b),6];const r=[];for(let i=0;i<s.length-1;i++)r.push([s[i],s[i+1]]);return r;}
const capOf=(a,b,br)=>G().base/(b-a)*(br?2:1);
const bkey=()=>JSON.stringify([BR().pillars.slice().sort(),BR().braces.slice().sort()]);
const bcost=()=>({braedt:6+2*BR().braces.length,sten:2*BR().pillars.length});
function costLine(){const c=bcost();return`${tr('At teste modellen er gratis. At bygge broen koster')} <b>${c.braedt} ${tr('brædder')}</b>${c.sten?` ${tr('og')} <b>${c.sten} ${tr('sten')}</b>`:''}. ${tr('Du har')} ${S.inv.braedt} ${tr('brædder og')} ${S.inv.sten} ${tr('sten')}.`;}
function openBridge(){
 const g=G();
 const info=S.grade===2?tr('Trillebøren med sten skal kunne køre sikkert over åen.'):S.grade===3?`${tr('Trillebøren vejer')} ${g.W} kg. ${tr('Den skal kunne køre sikkert over åen.')}`
  :S.grade===4?`${tr('Trillebøren vejer')} ${g.W} kg. ${tr('Under hvert stykke bro står, hvor meget det kan bære.')}`:`${tr('Trillebøren vejer')} ${g.W} kg. ${tr('Et stykke bro kan bære')} ${g.base} ÷ ${tr('længden')} kg. ${tr('Et skråstag fordobler det.')}`;
 openModal('bridge',`<h2>${tr('Bro over åen')}</h2><p>${info} ${tr('Åen er 6 meter bred.')}</p>
 <canvas id="bridgecv" class="pz"></canvas>
 <p class="small">${tr('Tryk i vandet for at sætte en')} <b>${tr('støttepille')}</b>. ${tr('Tryk på broen for at sætte et')} <b>${tr('skråstag')}</b>. ${tr('Tryk igen for at fjerne.')}</p>
 <p id="bmsg" style="font-weight:700;min-height:1.4em"></p><p id="bcost">${costLine()}</p>
 <div class="acts"><button data-act="close">${tr('Luk')}</button><button data-act="btest">${tr('Test modellen')}</button><button class="pri" data-act="bbuild" id="bbuild">${tr('Byg broen')}</button></div>`);
 bridgeUI={cart:-1,phase:'idle',fail:-1,sag:0,cy:0,cols:{},hintGlow:BR().fails>=2};
 $('#bridgecv').addEventListener('pointerdown',bridgeClick);modalTick=bridgeUpdate;modalDraw=bridgeDraw;updBridgeBtn();
}
function updBridgeBtn(){const b=$('#bbuild');if(!b)return;const c=bcost();const ok=BR().tested===bkey();const mat=S.inv.braedt>=c.braedt&&S.inv.sten>=c.sten;
 b.disabled=!(ok&&mat);const m=$('#bmsg');if(!m||bridgeUI.phase==='roll')return;
 if(ok&&!mat)m.textContent=`${tr('Modellen holder! Men du mangler')} ${Math.max(0,c.braedt-S.inv.braedt)} ${tr('brædder og')} ${Math.max(0,c.sten-S.inv.sten)} ${tr('sten')}.`;
 else if(!ok&&bridgeUI.phase==='idle')m.textContent='';$('#bcost').innerHTML=costLine();}
function bgeo(){const cv=$('#bridgecv');const w=cv.clientWidth,h=cv.clientHeight;const bank=Math.max(50,w*.12);return{w,h,bank,m:(w-2*bank)/6,deck:h*.42,water:h*.68};}
function bridgeClick(e){
 if(bridgeUI.phase==='roll')return;const r=e.currentTarget.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,g=bgeo(),B=BR();
 const pos=(x-g.bank)/g.m;
 if(y>g.deck+30){const p=Math.round(pos);if(p>=1&&p<=5&&Math.abs(pos-p)<.45){const i=B.pillars.indexOf(p);if(i>=0)B.pillars.splice(i,1);else B.pillars.push(p);
   const sp=spans(B.pillars).map(s=>s.join('-'));B.braces=B.braces.filter(b=>sp.includes(b));}else return;}
 else if(y>g.deck-40&&pos>0&&pos<6){const s=spans(B.pillars).find(s=>pos>s[0]&&pos<s[1]);if(s){const k=s.join('-');const i=B.braces.indexOf(k);if(i>=0)B.braces.splice(i,1);else B.braces.push(k);}}
 else return;
 bridgeUI.cols={};bridgeUI.phase='idle';bridgeUI.cart=-1;sfx('pick');updBridgeBtn();
}
function bridgeTest(){if(!bridgeUI||bridgeUI.phase==='roll')return;Object.assign(bridgeUI,{cart:-.8,phase:'roll',fail:-1,sag:0,cy:0,cols:{}});BR().tests++;$('#bmsg').textContent=tr('Trillebøren kører …');sfx('creak');}
function bridgeUpdate(dt){
 const u=bridgeUI;if(!u||u.phase!=='roll')return;const g=G(),B=BR();
 if(u.fail<0){u.cart+=dt*1.6;const sp=spans(B.pillars);
  sp.forEach((s,i)=>{if(u.cart>s[0]-.2&&u.cart<s[1]+.2){const r=g.W/capOf(s[0],s[1],B.braces.includes(s.join('-')));u.cols[i]=r;
    if(r>1&&u.cart>(s[0]+s[1])/2-.3&&u.fail<0){u.fail=i;sfx('splash');}}});
  if(u.cart>6.8&&u.fail<0){u.phase='ok';B.tested=bkey();skill('belastning',B.fails===0);if(B.tests===1)stars('bridge','Broen holdt i første forsøg');
   $('#bmsg').textContent=tr('Broen holdt! Nu kan du bygge den rigtige bro.');say('Pip','Den holdt! Alle stykker af broen kunne bære vægten.');sfx('win');updBridgeBtn();}
 }else{u.sag=Math.min(1,u.sag+dt*2);u.cy+=dt*120*u.sag;
  if(u.sag>=1&&u.cy>90){u.phase='fail';B.fails++;skill('belastning',false);const s=spans(B.pillars)[u.fail];
   const msg=S.grade>=4?`${tr('Plask! Stykket fra')} ${s[0]} ${tr('til')} ${s[1]} ${tr('meter kunne kun bære')} ${Math.round(capOf(s[0],s[1],B.braces.includes(s.join('-'))))} kg.`:tr('Plask! Et stykke af broen var for svagt.');
   $('#bmsg').textContent=msg+' '+tr('Prøv igen – det er bare en model.');
   const jokes=['Trillebøren ville vist bare bade.','Heldigvis var det kun en model. Ingen sten kom til skade!','Plask! Fiskene fik besøg.'];
   const H=MIS.find(m=>m.id==='bridge').hints();say('Pip',tr(jokes[B.fails%3])+(B.fails>=2?' '+tr(H[B.fails%2?1:2]):''));if(B.fails>=2)u.hintGlow=true;}}
}
function bridgeDraw(){
 const cv=$('#bridgecv');if(!cv||!bridgeUI)return;const dp=Math.min(2,devicePixelRatio||1),G2=bgeo(),B=BR();
 if(cv.width!==Math.round(G2.w*dp)){cv.width=Math.round(G2.w*dp);cv.height=Math.round(G2.h*dp);}
 const c=cv.getContext('2d');c.setTransform(dp,0,0,dp,0,0);const {w,h,bank,m,deck,water}=G2,u=bridgeUI,g=G();
 const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#bfe6f7');sky.addColorStop(1,'#eef8fc');c.fillStyle=sky;c.fillRect(0,0,w,h);
 c.fillStyle='rgba(255,255,255,.8)';[[.2,.15],[.7,.1]].forEach(([x,y])=>{c.beginPath();c.ellipse(w*x,h*y,40,12,0,0,7);c.ellipse(w*x+30,h*y+4,28,9,0,0,7);c.fill();});
 const wg=c.createLinearGradient(0,water,0,h);wg.addColorStop(0,'#4aa8d8');wg.addColorStop(1,'#1d5c88');c.fillStyle=wg;c.fillRect(bank,water,w-2*bank,h-water);
 c.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<6;i++)c.fillRect(bank+i*m+10+Math.sin(tNow*2+i)*6,water+8,m*.4,3);
 c.fillStyle='#5b4636';c.fillRect(bank,h-14,w-2*bank,14);
 [[0,bank],[w-bank,bank]].forEach(([x,bw])=>{c.fillStyle='#6b5240';c.fillRect(x,deck+6,bw,h);c.fillStyle='#7cab55';c.fillRect(x,deck+6,bw,10);});
 const X=p=>bank+p*m;
 for(let p=1;p<=5;p++){if(B.pillars.includes(p))continue;c.setLineDash([5,4]);const glow=u.hintGlow&&p===3;c.strokeStyle=glow?'#f2c230':'rgba(255,255,255,.75)';c.lineWidth=glow?4:2;
  c.beginPath();c.arc(X(p),water+28,14,0,7);c.stroke();c.setLineDash([]);c.fillStyle='rgba(255,255,255,.9)';c.font='bold 16px sans-serif';c.textAlign='center';c.fillText('+',X(p),water+34);
  c.font='12px sans-serif';c.fillText(p+' m',X(p),h-20);}
 const sp=spans(B.pillars);
 B.pillars.forEach(p=>{const pg=c.createLinearGradient(X(p)-9,0,X(p)+9,0);pg.addColorStop(0,'#b7bcc2');pg.addColorStop(1,'#6d7278');c.fillStyle=pg;c.fillRect(X(p)-9,deck+8,18,h-deck-22);c.strokeStyle='#4a4f55';c.lineWidth=1.5;c.strokeRect(X(p)-9,deck+8,18,h-deck-22);
  for(let y=deck+20;y<h-20;y+=14){c.beginPath();c.moveTo(X(p)-9,y);c.lineTo(X(p)+9,y);c.stroke();}});
 sp.forEach((s,i)=>{const x1=X(s[0]),x2=X(s[1]),br=B.braces.includes(s.join('-')),r=u.cols[i];
  const sag=u.fail===i?u.sag*40:0;const col=r==null?'#d9a86a':r<=.7?'#3fae5a':r<=1?'#f2c230':'#e5533d';
  c.fillStyle=col;c.strokeStyle='#6b4423';c.lineWidth=2;c.beginPath();c.moveTo(x1,deck);c.quadraticCurveTo((x1+x2)/2,deck+sag*2,x2,deck);c.lineTo(x2,deck+10);c.quadraticCurveTo((x1+x2)/2,deck+10+sag*2,x1,deck+10);c.closePath();c.fill();c.stroke();
  if(r!=null&&r>.7&&r<=1){c.strokeStyle='rgba(0,0,0,.35)';for(let x=x1+6;x<x2-4;x+=10){c.beginPath();c.moveTo(x,deck+9);c.lineTo(x+5,deck+1);c.stroke();}}
  if(r!=null&&r>1){c.strokeStyle='#1f2a2e';c.lineWidth=2;c.beginPath();const mx=(x1+x2)/2;c.moveTo(mx-8,deck+sag*1.6);c.lineTo(mx-2,deck+8+sag*1.6);c.lineTo(mx+4,deck+sag*1.6);c.lineTo(mx+9,deck+8+sag*1.6);c.stroke();}
  if(br){c.strokeStyle='#8b5a2b';c.lineWidth=4;const mx=(x1+x2)/2,dy=Math.min(60,(x2-x1)*.35);c.beginPath();c.moveTo(x1,deck+10);c.lineTo(mx,deck+10+dy);c.lineTo(x2,deck+10);c.moveTo(mx,deck+10);c.lineTo(mx,deck+10+dy);c.stroke();}
  if(S.grade>=4){const cap=Math.round(capOf(s[0],s[1],br)),L=s[1]-s[0];label(c,S.grade===5?`${g.base} ÷ ${L}${br?' × 2':''} = ${cap} kg`:`${tr('bærer')} ${cap} kg`,(x1+x2)/2,deck-14,13);}
 });
 if(u.cart>-1){const cx=X(u.cart),cy=deck-18+u.cy;c.fillStyle='#8b5a2b';c.beginPath();c.roundRect(cx-22,cy-14,40,18,3);c.fill();blob(c,cx-10,cy-16,7,'#6d7278','#b7bcc2');blob(c,cx+2,cy-18,8,'#6d7278','#b7bcc2');blob(c,cx+12,cy-15,6,'#6d7278','#b7bcc2');
  c.fillStyle='#1f2a2e';c.beginPath();c.arc(cx+12,cy+8,8,0,7);c.fill();c.strokeStyle='#8b5a2b';c.lineWidth=3;c.beginPath();c.moveTo(cx-22,cy-6);c.lineTo(cx-36,cy+4);c.stroke();
  if(u.phase==='roll'&&u.fail<0){c.fillStyle='rgba(242,194,48,.95)';c.beginPath();c.moveTo(cx-6,cy-60);c.lineTo(cx+6,cy-60);c.lineTo(cx+6,cy-44);c.lineTo(cx+12,cy-44);c.lineTo(cx,cy-32);c.lineTo(cx-12,cy-44);c.lineTo(cx-6,cy-44);c.fill();}
  if(S.grade>=3)label(c,g.W+' kg',cx,cy-66,13);}
}
function bridgeBuild(){const c=bcost(),B=BR();if(B.tested!==bkey()||S.inv.braedt<c.braedt||S.inv.sten<c.sten)return;
 S.inv.braedt-=c.braedt;S.inv.sten-=c.sten;const sg=E('sign');if(sg)delEnt(sg);addEnt({k:'bridge',x:BX,y:BY,w:2,h:1});closeModal();sfx('win');burst(BX+1,BY+.5,'#d9a86a',20,2);floater(BX+1,BY,tr('Broen er bygget!'));checkMission();}
Object.assign(ACT_EXTRA,{sawm:()=>{sawN=Math.max(1,sawN-1);openSaw();},sawp:()=>{sawN=Math.min(S.inv.stamme,sawN+1);openSaw();},sawgo:()=>doSaw(),btest:()=>bridgeTest(),bbuild:()=>bridgeBuild()});
