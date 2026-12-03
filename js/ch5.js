'use strict';
/* Kapitel 5: Havet og ballonsonden – fødekæder, bæredygtighed, varm luft, temperatur og højde */
Object.assign(GR[2],{chain:4,fq:0,fish:{start:50,grow:10,pct:0,need:6},bal:'hak',balW:4,balStep:1});
Object.assign(GR[3],{chain:5,fq:0,fish:{start:80,grow:20,pct:0,need:12},bal:'hak',balW:12,balStep:3});
Object.assign(GR[4],{chain:5,fq:1,fish:{start:200,grow:0,pct:10,need:15},bal:'vol',balW:2400,tOut:10,hq:'pred'});
Object.assign(GR[5],{chain:5,fq:2,fish:{start:150,grow:0,pct:20,need:25},bal:'vol',balW:3000,tOut:-10,hq:'zero'});
GR[2].hq='dir';GR[3].hq='read';
CHAP[4].teaser='Tågen letter mod vest. Ved vestkysten venter havet, fiskene og en vejrballon, der kan flyve højt op over øen.';
CHAP[5]={title:'Havet og ballonsonden',region:5,teaser:'',doneText:'Holdet har kortlagt havets fødekæde, fundet en fangst, der kan holde i mange år, og sendt en ballonsonde op over Lysø. Nu ved forskerne, hvordan øen hænger sammen – fra havbunden til himlen.'};
const okR5=t=>(x,y)=>reg[I(x,y)]===5&&ter[I(x,y)]===t;
const DOCK=nearestOk(7,37,(x,y)=>okR5(T.SAND)(x,y)&&ter[I(x-1,y)]===T.SEA),BAL=nearestOk(11,33,okR5(T.GRASS));
NOOBJ.push({x:DOCK.x,y:DOCK.y,r:1.5},{x:BAL.x,y:BAL.y,r:1.6});
HOOKS.start.push(s=>{s.ents.push({k:'dock',...DOCK},{k:'balloon',...BAL});});

/* ---------- små tegninger af havets dyr og planter ---------- */
const ORG={
 tang:{n:'Tang',svg:'<path d="M20 58c-6-14 6-20 0-34M32 58c6-16-6-22 2-40M44 58c-4-12 6-18 0-30" stroke="#2b9348" stroke-width="6" fill="none" stroke-linecap="round"/>'},
 plankton:{n:'Dyreplankton',svg:'<g fill="#e8833a">'+[[18,20],[40,16],[28,34],[48,40],[16,46],[36,52]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="5" ry="3"/><path d="M${x-5} ${y}l-4-3M${x-5} ${y}l-4 3" stroke="#e8833a"/>`).join('')+'</g>'},
 sild:{n:'Sild',svg:'<path d="M8 32c10-12 30-12 40 0-10 12-30 12-40 0z" fill="#b9cbd6" stroke="#1f2a2e" stroke-width="1.5"/><path d="M48 32l10-8v16z" fill="#b9cbd6" stroke="#1f2a2e" stroke-width="1.5"/><circle cx="16" cy="30" r="2"/>'},
 torsk:{n:'Torsk',svg:'<path d="M4 32c12-16 36-16 46 0-10 16-34 16-46 0z" fill="#a08a5c" stroke="#1f2a2e" stroke-width="1.5"/><path d="M50 32l10-10v20z" fill="#a08a5c" stroke="#1f2a2e" stroke-width="1.5"/><circle cx="13" cy="29" r="2.5"/><path d="M10 40l-2 8" stroke="#1f2a2e"/>'},
 sael:{n:'Sæl',svg:'<path d="M6 44c4-18 20-26 34-22 10 3 14 12 18 20-8 4-14 2-18 0-10 6-24 8-34 2z" fill="#7d8894" stroke="#1f2a2e" stroke-width="1.5"/><circle cx="14" cy="34" r="2"/><path d="M8 38h-6M8 40l-5 3" stroke="#1f2a2e"/>'}
};
const CHAIN=['tang','plankton','sild','torsk','sael'];
const orgIcon=(k,s)=>`<svg viewBox="0 0 64 64" width="${s||56}" height="${s||56}">${ORG[k].svg}</svg>`;

/* ---------- ting på kortet ---------- */
KINDS.dock={use:()=>{const m=MIS[S.mission];if(m&&m.id==='food')openFood();else if(m&&m.id==='fish')openFish();else say('Sora','Fra molen kan vi se ned i det klare vand. Der svømmer stimer af sild under os.');},
 draw:e=>at(e.x,e.y,c=>{shadow(c,0,40,40,5);
  for(let i=0;i<7;i++){c.fillStyle='#5b3a1e';c.fillRect(-i*44+4,34,6,14);c.fillRect(-i*44+36,34,6,14);}
  for(let i=0;i<15;i++){c.fillStyle=i%2?'#a8733f':'#bf8b55';c.fillRect(-260+i*20,18,19,18);}c.strokeStyle=OUT;c.lineWidth=1.5;c.strokeRect(-260,18,300,18);
  const b=Math.sin(tNow*1.6)*2;c.save();c.translate(-250,44+b);c.fillStyle='#e5533d';c.beginPath();c.moveTo(0,0);c.lineTo(46,0);c.lineTo(38,12);c.lineTo(8,12);c.closePath();c.fill();c.stroke();c.fillStyle='#fff';c.fillRect(4,0,38,3);c.restore();
  label(c,tr('Molen'),-110,10,13);})};
KINDS.balloon={use:()=>{const m=MIS[S.mission];if(m&&m.id==='balloon')openBalloon();else if(m&&m.id==='height')openHeight();else if(S.balloonUp)say('Malik','Ballonsonden svæver højt over øen og sender målinger ned til os.');else say('Malik','Her skal vi sende en ballonsonde op. Den måler luften højt over Lysø.');},
 draw:e=>{const up=!!S.balloonUp;at(e.x,e.y,c=>{shadow(c,24,44,12,3);c.fillStyle='#8b5a2b';c.beginPath();c.roundRect(14,30,20,14,3);c.fill();c.strokeStyle=OUT;c.stroke();
  if(!up){c.fillStyle='#e5533d';c.beginPath();c.ellipse(24,24,18,7,0,0,7);c.fill();c.fillStyle='#f2c230';c.beginPath();c.ellipse(24,22,10,4,0,0,7);c.fill();}
  else{c.strokeStyle='#ddd';c.lineWidth=1;c.beginPath();c.moveTo(24,30);c.quadraticCurveTo(30+Math.sin(tNow)*8,-60,24,-150);c.stroke();}
  label(c,tr('Ballonsonde'),24,-4,12);});
  if(up)at(e.x,e.y-4.2+Math.sin(tNow*.8)*.15,c=>drawBalloon(c,1));}};
function drawBalloon(c,s){c.save();c.translate(24,0);c.scale(s,s);
 const g=c.createRadialGradient(-8,-14,4,0,0,30);g.addColorStop(0,'#ffb27a');g.addColorStop(1,'#e5533d');c.fillStyle=g;c.strokeStyle=OUT;c.lineWidth=1.5;
 c.beginPath();c.moveTo(0,26);c.bezierCurveTo(-34,0,-26,-36,0,-36);c.bezierCurveTo(26,-36,34,0,0,26);c.fill();c.stroke();
 c.fillStyle='#f2c230';c.beginPath();c.moveTo(0,26);c.bezierCurveTo(-10,0,-10,-36,0,-36);c.bezierCurveTo(10,-36,10,0,0,26);c.fill();
 c.strokeStyle='#6b4423';c.beginPath();c.moveTo(-4,26);c.lineTo(-6,36);c.moveTo(4,26);c.lineTo(6,36);c.stroke();c.fillStyle='#5a5f66';c.fillRect(-7,36,14,10);c.restore();}

/* ---------- opgaver ---------- */
MIS.push(
 {ch:5,id:'food',who:'Sora',goal:()=>tr('Find havets fødekæde'),prog:()=>tr('Gå ud på molen ved vestkysten'),
  start:()=>moveNpc('Sora',DOCK.x+1.5,DOCK.y+1.5),
  intro:()=>'Velkommen til vestkysten! Herfra kan vi se ned i havet. Alt levende har brug for energi. Hjælp mig med at finde ud af, hvem der spiser hvem – fra solen og hele vejen op til de store dyr. Gå ud på molen.',
  done:()=>!!S.concepts.fodekaede,
  hints:()=>['Planter og tang laver deres egen næring med sollys. De kommer først.','Små dyr spiser tang og planter. Større dyr spiser de små.','Det største rovdyr kommer til sidst i kæden.']},
 {ch:5,id:'fish',who:'Sora',goal:()=>tr('Find en fangst, der kan holde'),prog:()=>tr('Gå ud på molen og prøv fiskeriet af'),
  intro:()=>{const f=G().fish;return`Holdet skal bruge mindst ${f.need} fisk om året. Men hvis vi fanger for mange, bliver der færre og færre fisk. Find en fangst, så der stadig er mindst ${f.start} fisk efter 5 år.`;},
  done:()=>!!S.concepts.baeredygtig,ok:()=>{},
  hints:()=>{const f=G().fish;return[f.pct?`Bestanden vokser med ${f.pct} % om året. ${f.pct} % af ${f.start} er ${f.start*f.pct/100}.`:`Bestanden vokser med ${f.grow} fisk om året.`,'Hvis I fanger lige så mange, som der kommer til, bliver bestanden lige stor.','Fanger I flere, end der kommer til, bliver der færre fisk hvert år.'];}},
 {ch:5,id:'balloon',who:'Malik',goal:()=>tr('Send ballonsonden til vejrs'),prog:()=>tr('Ballonen står på græsset ved vestkysten'),
  start:()=>moveNpc('Malik',BAL.x+1.5,BAL.y+.5),
  intro:()=>G().bal==='hak'?`Ballonsonden vejer ${G().balW} kg. Når luften inde i ballonen bliver varm, bliver den lettere end luften udenfor, og så stiger ballonen. Hvert hak på brænderen løfter ${G().balStep} kg mere.`:`Ballonsonden vejer ${G().balW} gram. Varm luft er lettere end kold luft. Hver kubikmeter luft løfter 100 gram for hver 10 grader, den er varmere end luften udenfor. Udenfor er der ${fmt(G().tOut)} grader.`,
  done:()=>!!S.balloonUp,ok:()=>unlock('varmluft'),
  hints:()=>{const g=G();return g.bal==='hak'?[`Tæl i spring på ${g.balStep}, til du når ${g.balW}.`,`${g.balW} ÷ ${g.balStep} = ?`,'Hvis ballonen ikke løfter sig, så skru et hak mere op.']:[tr('Hvor mange grader varmere er luften inde end ude? Inde minus ude.')+(g.tOut<0?' '+tr('Husk, at ude er under 0.'):''),'Løft = kubikmeter × (antal 10-grader-spring) × 100 gram.',`Prøv en større ballon, så behøver luften ikke være så varm.`];}},
 {ch:5,id:'height',who:'Ingrid',goal:()=>tr('Læs sondens målinger'),prog:()=>tr('Tryk på ballonsonden'),
  intro:()=>'Sonden har målt temperaturen, mens den steg op gennem luften. Tryk på ballonsonden og se grafen. Hvad sker der med temperaturen, jo højere man kommer op?',
  done:()=>!!S.concepts.hojde,
  hints:()=>['Find højden nederst på grafen, og gå lige op til linjen.','Linjen går ned, når man kommer højere op. Det bliver koldere.','Temperaturen falder lige meget for hver 500 meter.']}
);
CON.push(
 {ch:5,id:'fodekaede',t:'Fødekæder',txt:()=>tr('Tang og planter laver næring med sollys. Små dyr spiser dem, og større dyr spiser de små. Sådan går energien fra solen videre op gennem en fødekæde. Forsvinder et led, mærker alle de andre det.'),
  svg:CHAIN.map((k,i)=>`<g transform="translate(${4+i*40},34) scale(.55)">${ORG[k].svg}</g>`).join('')+[0,1,2,3].map(i=>`<path d="M${40+i*40} 52h6" stroke="#1f2a2e" stroke-width="2"/><path d="M${46+i*40} 49l4 3-4 3z"/>`).join('')},
 {ch:5,id:'baeredygtig',t:'Bæredygtighed',txt:c=>`${tr('Bæredygtigt betyder, at man kan blive ved i mange år, uden at naturen tager skade. Fanger man ikke flere fisk, end der kommer til hvert år, bliver der ved med at være fisk.')}${c&&c.eq?' '+c.eq:''}`,
  svg:'<path d="M20 95h170M20 95V10" stroke="#1f2a2e"/><polyline points="25,40 60,40 95,40 130,40 165,40" stroke="#2b9348" stroke-width="3" fill="none"/><polyline points="25,40 60,52 95,66 130,80 165,92" stroke="#e5533d" stroke-width="3" fill="none" stroke-dasharray="5 4"/>'},
 {ch:5,id:'varmluft',t:'Varm luft stiger',txt:()=>tr('Når luft bliver varm, fylder den mere og bliver lettere end den kolde luft omkring den. Derfor stiger varm luft til vejrs – og en ballon fuld af varm luft kan løfte en last. Jo varmere luften er, og jo større ballonen er, jo mere kan den løfte.'),
  svg:'<g transform="translate(76,50) scale(1.1)"><path d="M0 26C-34 0-26-36 0-36S34 0 0 26z" fill="#e5533d"/><rect x="-7" y="34" width="14" height="10" fill="#5a5f66"/></g><path d="M150 90V30M140 42l10-12 10 12" stroke="#e8833a" stroke-width="3" fill="none"/>'},
 {ch:5,id:'hojde',t:'Temperatur og højde',txt:()=>tr('Jo højere man kommer op i luften, jo koldere bliver det – og luften bliver tyndere, så lufttrykket falder. Derfor ligger der sne på bjergtoppe, selv om sommeren. Ballonsonden målte, at det blev 3 grader koldere for hver 500 meter.'),
  svg:'<path d="M20 100h170M20 100V8" stroke="#1f2a2e"/><polyline points="30,30 70,45 110,60 150,75 185,90" fill="none" stroke="#2d7dd2" stroke-width="3" transform="matrix(1 0 0 -1 0 120)"/><path d="M40 100l30-60 30 60z" fill="#eef4f8" stroke="#9fd3ea"/>'}
);

/* ---------- fødekæden ---------- */
let food=null;
function openFood(){
 const g=G(),n=g.chain,need=CHAIN.slice(0,n);food=food||{picked:[],order:shuffleSeed(need.slice(),S.day+7),q:false};
 const help=lvl('fodekaede')<0;
 openModal('food',`<h2>${tr('Havets fødekæde')}</h2><p>${tr('Tryk på dem i den rigtige rækkefølge. Start med det, der får sin energi direkte fra solen.')}</p>
 <div class="chain"><div class="link sun"><svg viewBox="0 0 64 64" width="56" height="56"><circle cx="32" cy="32" r="14" fill="#f2c230"/>${[...Array(8)].map((_,i)=>`<path d="M${32+Math.cos(i*.785)*19} ${32+Math.sin(i*.785)*19}L${32+Math.cos(i*.785)*27} ${32+Math.sin(i*.785)*27}" stroke="#f2c230" stroke-width="4" stroke-linecap="round"/>`).join('')}</svg><span>${tr('Solen')}</span></div>
 ${food.picked.map(k=>`<b class="arr">→</b><div class="link">${orgIcon(k)}<span>${tr(ORG[k].n)}</span></div>`).join('')}${food.picked.length<n?'<b class="arr">→</b><div class="link empty">?</div>':''}</div>
 ${food.picked.length<n?`<div class="row" style="justify-content:center">${food.order.filter(k=>!food.picked.includes(k)).map(k=>`<button class="org${help&&k===need[food.picked.length]?' glow':''}" data-act="fpick" data-k="${k}">${orgIcon(k,48)}<br>${tr(ORG[k].n)}</button>`).join('')}</div>`:''}
 ${food.q?foodQ():''}<p id="fmsg" style="font-weight:700;min-height:1.4em"></p><div class="acts"><button data-act="close">${tr('Luk')}</button></div>`);
}
function shuffleSeed(a,s){for(let i=a.length-1;i>0;i--){s=(s*9301+49297)%233280;const j=Math.floor(s/233280*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const FQ={1:{q:'Hvad sker der, hvis man fanger alt for mange sild?',a:['Torsken og sælen får mindre mad','Der kommer mere tang','Der sker ingenting'],ok:0},
 2:{q:'Hvad sker der med dyreplanktonet, hvis man fanger alt for mange sild?',a:['Det forsvinder også','Der bliver mere af det, fordi færre sild spiser det','Det bliver til tang'],ok:1}};
function foodQ(){const q=FQ[G().fq];return`<h3>${tr(q.q)}</h3><div class="row">${q.a.map((t,i)=>`<button data-act="fq" data-i="${i}">${tr(t)}</button>`).join('')}</div>`;}
function foodPick(k){
 const g=G(),need=CHAIN.slice(0,g.chain),want=need[food.picked.length];
 if(k!==want){skill('fodekaede',false);const prev=food.picked.length?tr(ORG[food.picked[food.picked.length-1]].n):tr('solen');$('#fmsg').textContent=`${tr(ORG[k].n)} ${tr('får ikke sin energi fra')} ${prev.toLowerCase()}. ${tr('Prøv en anden.')}`;sfx('creak');return;}
 food.picked.push(k);sfx('pick');
 if(food.picked.length===g.chain){skill('fodekaede',true);if(g.fq){food.q=true;openFood();$('#fmsg').textContent=tr('Kæden er rigtig! Svar på det sidste spørgsmål.');}else foodWin();return;}
 openFood();
}
function foodWin(){sfx('win');openFood();$('#fmsg').textContent=tr('Sådan hænger havet sammen! Energien fra solen går hele vejen op til sælen.');stars('chain','Fandt hele fødekæden');setTimeout(()=>{closeModal();unlock('fodekaede');checkMission();},1800);}
/* ---------- fiskeriet ---------- */
let fishC=null;
function fishSim(catchN){const f=G().fish;const ys=[f.start];let s=f.start;for(let y=0;y<5;y++){const grow=f.pct?Math.round(s*f.pct/100):f.grow;s=Math.max(0,s+grow-Math.min(s,catchN));ys.push(s);}return ys;}
function openFish(run){
 const f=G().fish;if(fishC===null)fishC=f.need;const ys=run?fishSim(fishC):[f.start];
 const max=f.start*1.6,Wd=420,Hd=200,px=i=>50+i*70,py=v=>Hd-30-(v/max)*(Hd-50);
 const chart=`<svg viewBox="0 0 ${Wd} ${Hd}" style="width:100%;background:#fff;border-radius:12px"><path d="M40 ${Hd-30}H${Wd-10}M40 ${Hd-30}V10" stroke="#1f2a2e"/>
  <line x1="40" x2="${Wd-10}" y1="${py(f.start)}" y2="${py(f.start)}" stroke="#2b9348" stroke-dasharray="6 4"/><text x="${Wd-12}" y="${py(f.start)-5}" text-anchor="end" font-size="11" fill="#2b9348">${tr('start')}: ${f.start}</text>
  ${[0,1,2,3,4,5].map(i=>`<text x="${px(i)}" y="${Hd-12}" font-size="11" text-anchor="middle">${i?tr('år')+' '+i:tr('nu')}</text>`).join('')}
  <polyline points="${ys.map((v,i)=>`${px(i)},${py(v)}`).join(' ')}" fill="none" stroke="#2d7dd2" stroke-width="4"/>${ys.map((v,i)=>`<circle cx="${px(i)}" cy="${py(v)}" r="5" fill="#2d7dd2"/><text x="${px(i)}" y="${py(v)-9}" font-size="12" font-weight="700" text-anchor="middle">${v}</text>`).join('')}</svg>`;
 const tip=lvl('baeredygtig')<0?`<p class="tip">${tr('Tip')}: ${f.pct?`${f.pct} % ${tr('af')} ${f.start} = ${f.start*f.pct/100}`:`${tr('Der kommer')} ${f.grow} ${tr('nye fisk til hvert år')}`}.</p>`:'';
 openModal('fish',`<h2>${tr('Fiskeriet')}</h2><p>${tr('Der er')} <b>${f.start}</b> ${tr('fisk i bugten.')} ${f.pct?`${tr('Hvert år vokser bestanden med')} <b>${f.pct} %</b>.`:`${tr('Hvert år kommer der')} <b>${f.grow}</b> ${tr('nye fisk til.')}`} ${tr('Holdet skal bruge mindst')} <b>${f.need}</b> ${tr('fisk om året.')}</p>${tip}${chart}
 <div class="stepper"><span>${tr('Fangst pr. år')}:</span><button data-act="fishc" data-d="-1">−</button><output>${fishC}</output><button data-act="fishc" data-d="1">+</button><span>${tr('fisk')}</span></div>
 <p id="fimsg" style="font-weight:700;min-height:1.4em"></p><div class="acts"><button data-act="close">${tr('Luk')}</button><button class="pri" data-act="fishrun">${tr('Fisk i 5 år')}</button></div>`);
 if(run){const end=ys[5],m=$('#fimsg');
  if(fishC<f.need){m.textContent=`${tr('Bestanden holder, men')} ${fishC} ${tr('fisk er for lidt til holdet. I skal bruge mindst')} ${f.need}.`;skill('baeredygtig',false);}
  else if(end<f.start){m.textContent=`${tr('Åh nej! Efter 5 år er der kun')} ${end} ${tr('fisk tilbage. I fanger flere, end der kommer til.')}`;skill('baeredygtig',false);sfx('creak');}
  else{const best=f.pct?Math.round(f.start*f.pct/100):f.grow;skill('baeredygtig',true);if(fishC===best)stars('fish','Fandt den største fangst, der kan holde');
   m.textContent=`${tr('Flot! Der er stadig')} ${end} ${tr('fisk efter 5 år. Den fangst kan holde i mange år.')}`;S.fishEq=`${tr('Vækst')} ${best} ${tr('fisk om året')}, ${tr('fangst')} ${fishC}.`;sfx('win');
   setTimeout(()=>{closeModal();unlock('baeredygtig',{eq:S.fishEq});checkMission();},2200);}}
}
/* ---------- ballonsonden ---------- */
let bal=null;
function balLift(){const g=G();return g.bal==='hak'?bal.hak*g.balStep:Math.max(0,bal.v*Math.floor((bal.t-g.tOut)/10)*100);}
function openBalloon(){
 const g=G();bal=bal||{hak:0,v:2,t:Math.max(20,g.tOut+10)};
 const L=balLift(),ok=L>=g.balW,unit=g.bal==='hak'?'kg':'g';
 const flame=g.bal==='hak'?bal.hak:Math.max(0,(bal.t-g.tOut)/10),sz=g.bal==='hak'?1:.7+bal.v*.1;
 const ctrl=g.bal==='hak'?`<div class="stepper"><span>${tr('Brænder')}:</span><button data-act="bhak" data-d="-1">−</button><output>${bal.hak}</output><button data-act="bhak" data-d="1">+</button><span>${tr('hak')}</span></div>`
  :`<div class="stepper"><span style="min-width:120px">${tr('Ballonens størrelse')}:</span>${[2,4,6].map(v=>`<button data-act="bvol" data-v="${v}" style="white-space:nowrap;${bal.v===v?'background:#2d7dd2;color:#fff':''}">${v} m³</button>`).join('')}</div>
   <div class="stepper"><span style="min-width:120px">${tr('Luften inde')}:</span><button data-act="btemp" data-d="-10">−</button><output>${fmt(bal.t)}</output><button data-act="btemp" data-d="10">+</button><span>°C</span></div>`;
 const eq=g.bal==='hak'?(S.grade>=3?`${bal.hak} × ${g.balStep} = ${L} kg`:`${tr('Løft')}: ${L} kg`):`${bal.v} × ${(bal.t-g.tOut)/10} × 100 = ${L} g`;
 openModal('balloon',`<h2>${tr('Ballonsonden')}</h2><p>${tr('Sonden vejer')} <b>${g.balW} ${unit}</b>. ${g.bal==='vol'?`${tr('Udenfor er der')} <b>${fmt(g.tOut)} °C</b>. ${tr('Hver m³ løfter 100 g for hver 10 grader, luften inde er varmere end ude.')}`:`${tr('Hvert hak på brænderen løfter')} <b>${g.balStep} kg</b>.`}</p>
 <svg id="balsvg" viewBox="0 0 300 200" style="width:100%;max-width:420px;display:block;margin:auto;background:linear-gradient(#bfe3f5,#eaf6fc);border-radius:12px"><path d="M0 190h300v10H0z" fill="#7cb35a"/>
  <g id="balg" style="transition:transform 2.6s ease-in"><g transform="translate(150,120) scale(${sz*1.6})"><path d="M0 26C-34 0-26-36 0-36S34 0 0 26z" fill="#e5533d" stroke="#1f2a2e" stroke-width="1"/><path d="M0 26C-10 0-10-36 0-36S10 0 0 26z" fill="#f2c230"/><path d="M-4 26l-2 10M4 26l2 10" stroke="#6b4423"/><rect x="-7" y="36" width="14" height="9" fill="#5a5f66"/>
  <path d="M0 ${30-Math.min(8,flame)*1.2}q-3 4 0 6q3-2 0-6z" fill="#ffb000" opacity="${flame?1:0}"/></g></g>
  <text x="12" y="22" font-size="13" font-weight="700">${tr('Løft')}: ${L} ${unit}</text><text x="12" y="40" font-size="13">${tr('Sonden')}: ${g.balW} ${unit}</text></svg>
 ${ctrl}<div class="eq">${eq}</div><p id="bmsg" style="font-weight:700;min-height:1.4em"></p>
 <div class="acts"><button data-act="close">${tr('Luk')}</button><button class="pri" data-act="bgo">${tr('Slip ballonen')}</button></div>`);
}
function balGo(){
 const g=G(),L=balLift();const gEl=$('#balg');
 if(L<g.balW){skill('varmluft',false);$('#bmsg').textContent=`${tr('Ballonen løfter kun')} ${L} ${g.bal==='hak'?'kg':'g'}, ${tr('men sonden vejer')} ${g.balW}. ${tr('Den bliver på jorden.')}`;if(gEl){gEl.style.transition='transform .3s';gEl.style.transform='translateY(-8px)';setTimeout(()=>{gEl.style.transform='';},300);}sfx('creak');return;}
 skill('varmluft',true);sfx('whoosh');if(gEl)gEl.style.transform='translateY(-240px)';$('#bmsg').textContent=tr('Den stiger! Sonden måler temperaturen hele vejen op.');
 setTimeout(()=>{S.balloonUp=true;closeModal();burst(BAL.x+.5,BAL.y,'#e5533d',16,2);say('Malik','Ballonsonden er på vej op! Om lidt sender den sine målinger ned til os.');checkMission();},2800);
}
/* ---------- højde og temperatur ---------- */
const HDATA=[[0,10],[500,7],[1000,4],[1500,1],[2000,-2]];
const HQ={dir:{q:'Hvad sker der med temperaturen, når sonden kommer højere op?',a:['Det bliver varmere','Det bliver koldere','Den er den samme'],ok:1},
 read:{q:'Hvor koldt var det i 1000 meters højde?',a:['7 grader','4 grader','1 grad'],ok:1},
 pred:{q:'Sonden fløj videre op til 2500 meter. Hvad tror du, den målte der?',a:['−5 grader','−2 grader','0 grader'],ok:0},
 zero:{q:'Mellem hvilke højder kom temperaturen under 0 grader? Og hvad vil sonden måle ved 3000 meter?',a:['1500–2000 m og −8 grader','1000–1500 m og −5 grader','1500–2000 m og −5 grader'],ok:0}};
function openHeight(){
 const g=G(),q=HQ[g.hq],Wd=420,Hd=230,px=h=>60+h/2000*320,py=t=>Hd-44-(t+8)*8.4;
 const chart=`<svg viewBox="0 0 ${Wd} ${Hd}" style="width:100%;background:#fff;border-radius:12px">
  ${[-8,-6,-4,-2,0,2,4,6,8,10,12].map(t=>`<line x1="50" x2="${Wd-20}" y1="${py(t)}" y2="${py(t)}" stroke="${t===0?'#1f2a2e':'#eee'}" stroke-width="${t===0?2:1}"/><text x="44" y="${py(t)+4}" font-size="11" text-anchor="end">${fmt(t)}</text>`).join('')}
  ${HDATA.map(([h])=>`<text x="${px(h)}" y="${Hd-22}" font-size="11" text-anchor="middle">${h} m</text>`).join('')}<text x="${Wd/2}" y="${Hd-6}" font-size="11" text-anchor="middle">${tr('højde')}</text><text x="12" y="14" font-size="11">°C</text>
  <polyline points="${HDATA.map(([h,t])=>`${px(h)},${py(t)}`).join(' ')}" fill="none" stroke="#e5533d" stroke-width="4"/>${HDATA.map(([h,t])=>`<circle cx="${px(h)}" cy="${py(t)}" r="5" fill="#e5533d"/>${S.grade>=4?'':`<text x="${px(h)+8}" y="${py(t)-8}" font-size="11">${fmt(t)}</text>`}`).join('')}</svg>`;
 openModal('height',`<h2>${tr('Sondens målinger')}</h2>${chart}<h3>${tr(q.q)}</h3><div class="row">${q.a.map((t,i)=>`<button data-act="hq" data-i="${i}">${tr(t).replace(/-(\d)/g,'−$1')}</button>`).join('')}</div>
 <p id="hmsg" style="font-weight:700;min-height:1.4em"></p><div class="acts"><button data-act="close">${tr('Luk')}</button></div>`);
}
function heightAns(i){const q=HQ[G().hq];
 if(i!==q.ok){skill('hojde',false);$('#hmsg').textContent=tr('Ikke helt. Se på linjen igen – den falder 3 grader for hver 500 meter.');sfx('creak');return;}
 skill('hojde',true);sfx('win');$('#hmsg').textContent=tr('Rigtigt! Jo højere op, jo koldere. Derfor ligger der sne på gletsjeren højt oppe på øen.');
 setTimeout(()=>{closeModal();unlock('hojde');say('Ingrid','Nu har vi målt hele Lysø – fra havbunden til himlen. Forskerholdet er stolte af dig!');checkMission();},2200);}

Object.assign(ACT_EXTRA,{fpick:b=>foodPick(b.dataset.k),
 fq:b=>{const q=FQ[G().fq];if(+b.dataset.i===q.ok){skill('fodekaede',true);foodWin();}else{skill('fodekaede',false);$('#fmsg').textContent=tr('Tænk på, hvem der spiser sild, og hvem sildene spiser.');}},
 fishc:b=>{fishC=Math.max(0,fishC+(+b.dataset.d)*(G().fish.pct?5:1));openFish();},fishrun:()=>openFish(true),
 bhak:b=>{bal.hak=clamp(bal.hak+(+b.dataset.d),0,12);openBalloon();},bvol:b=>{bal.v=+b.dataset.v;openBalloon();},btemp:b=>{const g=G();bal.t=clamp(bal.t+(+b.dataset.d),g.tOut,100);openBalloon();},bgo:()=>balGo(),
 hq:b=>heightAns(+b.dataset.i)});
