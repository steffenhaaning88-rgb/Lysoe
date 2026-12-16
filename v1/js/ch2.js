'use strict';
/* Kapitel 2: Skovdalen – vippestang, planters behov, søjlediagram, opskrifter og forhold */
Object.assign(GR[2],{Wb:60,F:30,rain:'max',rcp:{base:2,to:4,ing:[['baer',3],['groent',1],['vand',2]],unit:'kopper',step:1}});
Object.assign(GR[3],{Wb:120,F:30,rain:[20,30],rcp:{base:2,to:6,ing:[['baer',3],['groent',1],['vand',2]],unit:'kopper',step:1}});
Object.assign(GR[4],{Wb:150,F:40,rain:[25,35],rcp:{base:4,to:6,ing:[['baer',6],['groent',2],['vand',.5]],unit:'liter',step:.25}});
Object.assign(GR[5],{Wb:240,F:40,rain:'avg',rcp:{base:4,to:10,ing:[['baer',8],['groent',2],['vand',1]],unit:'liter',step:.5}});
CHAP[1].teaser='Tågen letter over skovdalen mod nordvest. Der venter en kampesten, et drivhus og en vejrstation.';
CHAP[2]={title:'Skovdalen',region:2,teaser:'',doneText:'Kilden løber, drivhuset gror, og holdet har lært at læse vejret. Skovdalen er blevet en del af stationen.'};
const V2={x:19,y:25},SPRING={x:15,y:24},BOULDER={x:16,y:24},WEATHER={x:23,y:27};
clearArea(V2.x,V2.y,4.2,T.GRASS);NOOBJ.push({...V2,r:4.5},{...WEATHER,r:1.5});
INV.push(['groent','Grøntsager'],['suppe','Suppe']);
IC.groent='<svg class="i" viewBox="0 0 24 24"><path d="M12 22c-4-3-6-8-4-13 3 1 5 4 4 13z" fill="#e8833a"/><path d="M12 9c-1-3 0-5 2-6M12 9c1-2 3-3 5-3M12 9c-2-2-4-2-6-1" stroke="#3f8a4a" stroke-width="2" fill="none"/></svg>';
IC.suppe='<svg class="i" viewBox="0 0 24 24"><path d="M3 11h18a9 9 0 01-18 0z" fill="#c9652a" stroke="#6b4423"/><path d="M8 7c0-2 2-2 2-4M13 7c0-2 2-2 2-4" stroke="#8a8f96" stroke-width="1.5" fill="none"/></svg>';
FOODKEYS.push('groent','suppe');

HOOKS.start.push(s=>{s.ents.push({k:'spring',...SPRING},{k:'boulder',...BOULDER},{k:'wstation',...WEATHER,hidden:true},{k:'pot',x:CAMP.x-1,y:CAMP.y+2,hidden:true});});
HOOKS.morning.push(()=>{const g=E('greenhouse');if(g&&g.grown){S.inv.groent=(S.inv.groent||0)+4;return tr('Drivhuset gav 4 grøntsager.');}});

/* ---------- ting på kortet ---------- */
KINDS.spring={use:()=>say('Pip',E('boulder')?'Her er en kilde med friskt vand, men en stor kampesten ligger i vejen.':'Kilden løber frit. Nu kan drivhuset få vand.'),
 draw:e=>at(e.x,e.y,c=>{const free=!E('boulder');for(let a=0;a<7;a++)blob(c,24+Math.cos(a*.9)*15,26+Math.sin(a*.9)*11,5,'#6d7278','#b7bcc2');
  const g=c.createRadialGradient(24,26,2,24,26,13);g.addColorStop(0,free?'#bfefff':'#7fb6cc');g.addColorStop(1,free?'#3aa6c2':'#4f7f90');c.fillStyle=g;c.beginPath();c.ellipse(24,26,12,8,0,0,7);c.fill();
  if(free){c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1.5;const r=(tNow*8)%10;c.beginPath();c.ellipse(24,26,r,r*.6,0,0,7);c.stroke();}})};
KINDS.boulder={use:()=>openLever(),draw:e=>at(e.x,e.y,c=>{shadow(c,24,42,22,7);const g=c.createRadialGradient(16,8,4,24,22,26);g.addColorStop(0,'#c3c8cd');g.addColorStop(1,'#5f646b');
 c.fillStyle=g;c.strokeStyle=OUT;c.lineWidth=1.5;c.beginPath();c.moveTo(2,40);c.bezierCurveTo(-2,10,18,-4,32,2);c.bezierCurveTo(50,8,52,34,44,42);c.closePath();c.fill();c.stroke();
 c.fillStyle='rgba(80,120,60,.6)';c.beginPath();c.ellipse(20,6,10,4,-.3,0,7);c.fill();label(c,tr('Kampesten'),24,-12,12);})};
KINDS.greenhouse={use:e=>openGarden(e),light:()=>1.6,draw:e=>at(e.x,e.y,c=>{const w=e.w*48,h=e.h*48;c.fillStyle='rgba(10,30,20,.25)';c.fillRect(6,10,w,h);
 c.fillStyle='#6b4423';c.fillRect(0,h*.35,w,h*.65);const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'rgba(220,245,255,.85)');g.addColorStop(1,'rgba(150,210,235,.75)');
 c.fillStyle=g;c.strokeStyle='#5b3b22';c.lineWidth=3;c.beginPath();c.moveTo(0,h*.35);c.lineTo(w*.5,-h*.25);c.lineTo(w,h*.35);c.lineTo(w,h);c.lineTo(0,h);c.closePath();c.fill();c.stroke();
 c.lineWidth=1.5;for(let x=w/6;x<w;x+=w/6){c.beginPath();c.moveTo(x,h);c.lineTo(x,x<w/2?h*.35-(x/(w/2))*h*.6:h*.35-((w-x)/(w/2))*h*.6);c.stroke();}
 if(e.grown)for(let i=0;i<6;i++){blob(c,12+i*(w-24)/5,h-12,7,'#3f8a4a','#7ccf6a');c.fillStyle='#e8833a';c.beginPath();c.arc(12+i*(w-24)/5+3,h-16,2.5,0,7);c.fill();}
 c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.moveTo(w*.15,h*.3);c.lineTo(w*.35,h*.05);c.lineTo(w*.4,h*.12);c.lineTo(w*.2,h*.38);c.fill();label(c,tr('Drivhus'),w/2,-h*.3,13);})};
KINDS.wstation={use:()=>openRain(),draw:e=>at(e.x,e.y,c=>{shadow(c,24,43,10,3);c.fillStyle='#e9ecef';c.fillRect(22,4,4,39);c.strokeStyle=OUT;c.strokeRect(22,4,4,39);
 const r=tNow*6;c.strokeStyle='#1f2a2e';c.lineWidth=2;for(let k=0;k<3;k++){const a=r+k*2.09;c.beginPath();c.moveTo(24,4);c.lineTo(24+Math.cos(a)*11,4+Math.sin(a)*4);c.stroke();c.fillStyle='#e5533d';c.beginPath();c.arc(24+Math.cos(a)*11,4+Math.sin(a)*4,3,0,7);c.fill();}
 c.fillStyle='#fff';c.strokeStyle='#2d7dd2';c.lineWidth=1.5;c.beginPath();c.roundRect(30,22,10,16,2);c.fill();c.stroke();c.fillStyle='#4aa8d8';c.fillRect(31,30,8,7);label(c,tr('Vejrstation'),24,-8,12);})};
KINDS.pot={use:()=>openRecipe(),draw:e=>at(e.x,e.y,c=>{shadow(c,24,42,14,4);c.strokeStyle='#3b3b3b';c.lineWidth=3;c.beginPath();c.moveTo(8,42);c.lineTo(24,6);c.lineTo(40,42);c.stroke();
 const g=c.createLinearGradient(10,20,38,40);g.addColorStop(0,'#5a5f66');g.addColorStop(1,'#1f2a2e');c.fillStyle=g;c.beginPath();c.ellipse(24,30,14,11,0,0,Math.PI);c.lineTo(10,24);c.lineTo(38,24);c.closePath();c.fill();
 c.fillStyle='#c9652a';c.beginPath();c.ellipse(24,24,14,4,0,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=1.5;for(let k=0;k<2;k++){const y=16-((tNow*10+k*8)%14);c.beginPath();c.moveTo(20+k*8,y+6);c.quadraticCurveTo(16+k*8,y+2,20+k*8,y-2);c.stroke();}label(c,tr('Gryde'),24,-6,12);})};

/* ---------- byggemenu ---------- */
BUILDS.greenhouse={label:'Drivhus',w:3,h:2,show:()=>S.open.includes(2),avail:()=>S.open.includes(2)&&!E('greenhouse'),suggest:()=>MIS[S.mission]&&MIS[S.mission].id==='garden'&&!E('greenhouse'),
 cost:()=>'Et drivhus er 3 × 2 felter og koster 10 brædder og 4 sten. Det skal stå tæt ved kilden.',
 info:(r,ri)=>{const d=Math.hypot(r.x+1.5-SPRING.x,r.y+1-SPRING.y),okD=d<7;let html=`<div>${tr('Drivhuset koster 10 brædder og 4 sten. Du har')} ${S.inv.braedt} ${tr('brædder og')} ${S.inv.sten} ${tr('sten')}.</div>`;
  if(ri.bad)html+=`<div class="bad">${tr('Nogle felter er optaget (røde).')}</div>`;if(!okD)html+=`<div class="bad">${tr('Drivhuset skal stå tæt ved kilden, så planterne kan få vand.')}</div>`;
  const mat=S.inv.braedt>=10&&S.inv.sten>=4;if(!mat)html+=`<div class="bad">${tr('Du har ikke nok materialer.')}</div>`;const can=!ri.bad&&okD&&mat;if(can)html+=`<div class="ok">${tr('Her er godt!')}</div>`;return{html,can};},
 place:r=>{S.inv.braedt-=10;S.inv.sten-=4;addEnt({k:'greenhouse',x:r.x,y:r.y,w:3,h:2,trials:0});say('Sora','Drivhuset er bygget! Tryk på det for at så frø. Lad os finde ud af, hvad planterne har brug for.');}};

/* ---------- opgaver ---------- */
MIS.push(
 {ch:2,id:'lever',who:'Ingrid',goal:()=>tr('Flyt kampestenen fra kilden'),prog:()=>tr('Tryk på kampestenen i skovdalen'),
  intro:()=>'Tågen er lettet over skovdalen! Sora fandt en kilde mod nordvest, men en kæmpe kampesten ligger i vejen. Den er alt for tung at skubbe. Måske kan en lang stang og en sten under den hjælpe?',
  done:()=>!E('boulder'),ok:()=>unlock('vippestang'),
  hints:()=>['Kampestenen ligger i skovdalen nordvest for lejren. Følg kompasset mod nordvest.','Flyt omdrejningspunktet – den lille sten under stangen – tættere på kampestenen.','Jo længere din ende af stangen er, jo lettere er det at løfte.']},
 {ch:2,id:'garden',who:'Sora',goal:()=>E('greenhouse')?tr('Find ud af, hvad planterne har brug for'):tr('Byg et drivhus ved kilden'),prog:()=>{const g=E('greenhouse');return g?`${tr('Forsøg')}: ${g.trials}`:tr('Tryk på Byg og vælg Drivhus');},
  intro:()=>'Nu har vi vand! Lad os bygge et drivhus tæt ved kilden. Det koster 10 brædder og 4 sten. Så kan vi undersøge, hvad planter har brug for for at gro.',
  done:()=>{const g=E('greenhouse');return g&&g.grown;},ok:()=>unlock('planter'),
  hints:()=>E('greenhouse')?['Planter har brug for tre ting: lys, vand og god jord. Prøv forskellige kombinationer i de tre bakker.','For meget vand kan være lige så dårligt som for lidt.','Et godt forsøg: lav kun én ting om ad gangen, så ved du, hvad der gjorde forskellen.']:['Tryk på Byg og vælg Drivhus. Det skal stå tæt ved kilden.','Du skal bruge 10 brædder og 4 sten. Sav flere brædder på savbukken.']},
 {ch:2,id:'rain',who:'Sora',goal:()=>tr('Vælg den bedste uge til at så'),prog:()=>tr('Tryk på vejrstationen'),
  start:()=>{const w=E('wstation');w.hidden=false;rebuildGrid();},
  intro:()=>'Pip har målt regnen her i dalen i otte uger. Søjlerne på vejrstationen viser, hvor meget det regnede. Kan du finde den bedste uge til at så frø ude på marken?',
  done:()=>!!S.concepts.soejle,
  hints:()=>{const g=G();return g.rain==='max'?['Den højeste søjle viser den uge, hvor det regnede mest.','Tæl klodserne i hver søjle.']:g.rain==='avg'?['Gennemsnittet finder du ved at lægge alle ugerne sammen og dele med 8.','Alle ugerne giver tilsammen 200 mm. 200 delt med 8 er 25.']:[`Find en søjle, der når mellem ${g.rain[0]} og ${g.rain[1]} mm. Brug tallene i siden.`,'Følg toppen af søjlen vandret ind til tallene.'];}},
 {ch:2,id:'soup',who:'Malik',goal:()=>tr('Lav suppe til hele holdet'),prog:()=>`${tr('Du har')} ${S.inv.baer} ${tr('bær og')} ${S.inv.groent||0} ${tr('grøntsager')}`,
  start:()=>{const p=E('pot');p.hidden=false;rebuildGrid();},
  intro:()=>{const r=G().rcp;return`Mmm, grøntsager! Jeg har en opskrift på bærsuppe til ${r.base} personer, men i aften skal den række til ${r.to}. Gryden står ved lejren. Kan du regne ud, hvor meget der skal i?`;},
  done:()=>!!S.concepts.opskrift,
  hints:()=>{const r=G().rcp,f=r.to/r.base;return[`Opskriften er til ${r.base} personer. Du skal lave til ${r.to}. Hvor mange gange større skal suppen være?`,S.grade<=3?`${r.to} er ${f} gange ${r.base}. Så skal der ${f} gange så meget af det hele.`:`Find først, hvor meget der skal til 1 person, og gang så med ${r.to}.`,'Saml flere bær og grøntsager, hvis du mangler.'];}}
);

/* ---------- feltdagbog ---------- */
CON.push(
 {ch:2,id:'vippestang',t:'Vippestang',txt:c=>`${tr('En vippestang er en lang stang, der vipper over et omdrejningspunkt. Når omdrejningspunktet er tæt på det tunge, og din ende er lang, kan du løfte meget mere, end du kan med hænderne.')}`+(S.grade>=4&&c.p?` ${tr('Stenen')}: ${c.Wb} kg × ${c.p} m = ${c.Wb*c.p}. ${tr('Dig')}: ${c.F} kg × ${10-c.p} m = ${c.F*(10-c.p)}.`:''),
  svg:'<path d="M20 70L180 40" stroke="#8b5a2b" stroke-width="8" stroke-linecap="round"/><path d="M60 64l12 26H48z" fill="#8a8f96"/><circle cx="34" cy="50" r="18" fill="#7d838a"/><path d="M175 10v22" stroke="#f2c230" stroke-width="5"/><path d="M167 26l8 10 8-10" fill="#f2c230"/>'},
 {ch:2,id:'planter',t:'Planters behov',txt:()=>tr('Planter har brug for lys, vand og god jord for at gro. For lidt vand får dem til at visne, og for meget vand får rødderne til at rådne. I et godt forsøg laver man kun én ting om ad gangen.'),
  svg:'<rect x="20" y="80" width="160" height="22" fill="#6b4423"/><path d="M50 80V50M100 80V24M150 80V60" stroke="#3f8a4a" stroke-width="4"/><circle cx="50" cy="48" r="8" fill="#7ccf6a"/><circle cx="100" cy="22" r="12" fill="#7ccf6a"/><circle cx="150" cy="58" r="6" fill="#a9b86a"/><circle cx="175" cy="18" r="10" fill="#ffd84a"/>'},
 {ch:2,id:'soejle',t:'Søjlediagram',txt:c=>tr('Et søjlediagram viser tal som søjler, så man hurtigt kan sammenligne dem. Jo højere søjlen er, jo større er tallet. Tallene langs siden hjælper med at aflæse, hvor højt hver søjle når.')+(S.grade>=5?' '+tr('Gennemsnittet er summen af alle tallene delt med, hvor mange der er.'):''),
  svg:'<path d="M20 10v86h170" stroke="#1f2a2e" stroke-width="2" fill="none"/>'+[10,15,30,45,40,20,25,15].map((v,i)=>`<rect x="${30+i*20}" y="${96-v*1.8}" width="14" height="${v*1.8}" fill="#4aa8d8"/>`).join('')},
 {ch:2,id:'opskrift',t:'Opskrifter og forhold',txt:c=>{const r=G().rcp;return`${tr('En opskrift passer til et bestemt antal personer. Skal der laves til flere, skal alle ingredienser ganges med det samme tal, så smagen bliver den samme.')} ${r.base} → ${r.to}: ${tr('alt ganges med')} ${fmtQ(r.to/r.base)}.`;},
  svg:'<ellipse cx="100" cy="70" rx="60" ry="26" fill="#5a5f66"/><ellipse cx="100" cy="56" rx="60" ry="14" fill="#c9652a"/><text x="100" y="22" font-size="16" text-anchor="middle" font-weight="700">2 → 4 = × 2</text>'}
);
const fmtQ=v=>{const w=Math.floor(v),f=Math.round((v-w)*4);const fr=['','¼','½','¾'][f];return(w?w:'')+(fr?(w?' ':'')+fr:'')||'0';};

/* ---------- vippestangen ---------- */
let lev=null;
function openLever(){
 const g=G();lev=lev||{p:5,ang:0,phase:'idle',tries:0,bx:0};lev.phase='idle';lev.ang=0;lev.bx=0;
 openModal('lever',`<h2>${tr('Kampestenen')}</h2><p>${S.grade>=3?`${tr('Kampestenen vejer')} <b>${g.Wb} kg</b>. ${tr('Du kan trykke med')} <b>${g.F} kg</b>. `:tr('Kampestenen er meget tung. ')}${tr('Stangen er 10 meter lang.')}</p>
 <canvas id="levcv" class="pz"></canvas><p class="small">${tr('Tryk på stangen for at flytte omdrejningspunktet (den lille trekant).')}</p><p id="lmsg" style="font-weight:700;min-height:1.4em"></p>
 <div class="acts"><button data-act="close">${tr('Luk')}</button><button class="pri" data-act="levgo">${tr('Tryk på stangen!')}</button></div>`);
 $('#levcv').addEventListener('pointerdown',e=>{if(lev.phase!=='idle'&&lev.phase!=='fail')return;const r=e.currentTarget.getBoundingClientRect();const x=e.clientX-r.left,W2=r.width,L=W2*.78,x0=W2*.12;
  lev.p=clamp(Math.round((x-x0)/L*10),1,9);lev.phase='idle';lev.ang=0;sfx('pick');$('#lmsg').textContent='';});
 modalTick=dt=>{if(lev.phase==='lift'){lev.ang=Math.min(.32,lev.ang+dt*.5);if(lev.ang>=.32){lev.bx+=dt*3;if(lev.bx>2.4){lev.phase='done';const b=E('boulder');if(b){delEnt(b);}S.lev={p:lev.p};
   unlock('vippestang',{Wb:G().Wb,F:G().F,p:lev.p});if(lev.tries===1)stars('lever','Kampestenen flyttet i første forsøg');closeModal();sfx('splash');burst(SPRING.x+.5,SPRING.y+.5,'#bfefff',20,2);say('Ingrid','Den rullede væk! Nu løber kilden frit.');checkMission();}}}
  if(lev.phase==='fail'){lev.ang=Math.max(-.05,Math.sin(tNow*30)*.015);}};
 modalDraw=drawLever;
}
function levGo(){const g=G();lev.tries++;const ok=g.Wb*lev.p<=g.F*(10-lev.p);skill('vippestang',ok);
 if(ok){lev.phase='lift';sfx('creak');$('#lmsg').textContent=tr('Den løfter sig!');}
 else{lev.phase='fail';sfx('creak');const m=S.grade>=4?`${tr('Stenen')}: ${g.Wb} × ${lev.p} = ${g.Wb*lev.p}. ${tr('Dig')}: ${g.F} × ${10-lev.p} = ${g.F*(10-lev.p)}. ${tr('Din side skal være mindst lige så stor.')}`:tr('Den rokker sig ikke. Prøv at flytte omdrejningspunktet.');
  $('#lmsg').textContent=m;if(lev.tries>=2)say('Pip',MIS.find(m=>m.id==='lever').hints()[1]);}}
function drawLever(){
 const cv=$('#levcv');if(!cv||!lev)return;const dp=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.round(w*dp)){cv.width=Math.round(w*dp);cv.height=Math.round(h*dp);}
 const c=cv.getContext('2d'),g=G();c.setTransform(dp,0,0,dp,0,0);const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#cfeacb');sky.addColorStop(1,'#f3f8ec');c.fillStyle=sky;c.fillRect(0,0,w,h);
 c.fillStyle='#5b8f45';c.fillRect(0,h*.78,w,h*.22);
 const L=w*.78,x0=w*.12,yb=h*.66,fx=x0+L*lev.p/10;
 c.fillStyle='#7d838a';c.beginPath();c.moveTo(fx,yb);c.lineTo(fx+18,h*.78);c.lineTo(fx-18,h*.78);c.closePath();c.fill();c.strokeStyle=OUT;c.stroke();
 c.save();c.translate(fx,yb);c.rotate(lev.ang);
 c.fillStyle='#a8733f';c.strokeStyle='#5b3b22';c.lineWidth=2;c.fillRect(-L*lev.p/10,-6,L,12);c.strokeRect(-L*lev.p/10,-6,L,12);
 for(let i=0;i<=10;i++){const x=-L*lev.p/10+L*i/10;c.fillStyle='#5b3b22';c.fillRect(x-1,-6,2,12);}
 // stenen
 const br=Math.min(70,30+g.Wb/6);c.save();c.translate(-L*lev.p/10+br*.4+lev.bx*80,-br-6);c.rotate(lev.bx*2);blob(c,0,br*.1,br,'#5f646b','#c3c8cd');c.restore();
 // forskeren
 c.save();c.translate(L*(10-lev.p)/10-20,-60);c.scale(1.1,1.1);drawPerson(c,S.color,'#1f2a2e',-1,0,0,'nobag');c.restore();
 c.restore();
 c.fillStyle='rgba(242,194,48,.95)';const ax=x0+L-10;c.beginPath();c.moveTo(ax-6,yb-140);c.lineTo(ax+6,yb-140);c.lineTo(ax+6,yb-118);c.lineTo(ax+13,yb-118);c.lineTo(ax,yb-100);c.lineTo(ax-13,yb-118);c.lineTo(ax-6,yb-118);c.fill();
 const sa=lev.p,ma=10-lev.p;c.font='bold 14px sans-serif';
 label(c,S.grade===2?'':`${sa} m`,x0+L*sa/20,yb+28,14);label(c,S.grade===2?'':`${ma} m`,fx+L*ma/20,yb+28,14);
 if(S.grade>=4){label(c,`${g.Wb} × ${sa} = ${g.Wb*sa}`,x0+60,24,15);label(c,`${g.F} × ${ma} = ${g.F*ma}`,w-80,24,15);label(c,g.Wb*sa<=g.F*ma?'≤ ✓':'>',w/2,24,18);}
 else if(S.grade===3){label(c,`${g.Wb} kg`,x0+50,24,15);label(c,`${g.F} kg`,w-60,24,15);}
}

/* ---------- drivhuset ---------- */
let gar=null;
const LIGHT=[['sol','Sol',1],['skygge','Skygge',.4]],WATER2=[['lidt','Lidt',.4],['passende','Passende',1],['meget','Meget',.5]],SOIL=[['sand','Sand',.5],['muld','Muld',1]];
function openGarden(e){
 if(e.grown){say('Sora','Planterne gror flot. Hver morgen høster vi 4 grøntsager.');return;}
 gar=gar||{trays:[[0,0,0],[1,1,1],[0,2,0]],res:null};renderGarden(e);
}
function renderGarden(e){
 const opt=(t,i,list,lbl)=>`<div class="seg" style="margin:3px 0">${list.map((o,j)=>`<button class="sm ${gar.trays[t][i]===j?'on':''}" data-act="gset" data-t="${t}" data-i="${i}" data-j="${j}">${tr(o[1])}</button>`).join('')}</div>`;
 const res=gar.res;
 openModal('garden',`<h2>${tr('Drivhuset')}</h2><p>${tr('Så frø i tre bakker. Vælg lys, vand og jord til hver bakke, og se hvad der sker efter 5 dage.')}</p>
 <div class="pages">${gar.trays.map((tt,t)=>`<div class="page"><h4>${tr('Bakke')} ${t+1}</h4><b class="small">${tr('Lys')}</b>${opt(t,0,LIGHT)}<b class="small">${tr('Vand')}</b>${opt(t,1,WATER2)}<b class="small">${tr('Jord')}</b>${opt(t,2,SOIL)}
  ${res?`<svg viewBox="0 0 120 90" style="width:100%;height:90px"><rect x="10" y="72" width="100" height="14" fill="#6b4423"/><path d="M60 72V${72-res[t]*6}" stroke="#3f8a4a" stroke-width="4"/>${res[t]>2?`<circle cx="60" cy="${70-res[t]*6}" r="${4+res[t]*.8}" fill="${res[t]>8?'#7ccf6a':'#a9b86a'}"/>`:''}</svg><div class="eq" style="font-size:18px">${S.grade>=3?res[t]+' cm':''}</div>`:''}</div>`).join('')}</div>
 <p id="gmsg" style="font-weight:700"></p><div class="acts"><button data-act="close">${tr('Luk')}</button><button class="pri" data-act="ggo">${tr('Så og vent 5 dage')}</button></div>`);
 modal='garden';gar.e=e;
}
function gardenGo(){
 const e=gar.e;e.trials++;gar.res=gar.trays.map(([l,w,s])=>Math.round(10*LIGHT[l][2]*WATER2[w][2]*SOIL[s][2]));
 // fair forsøg: to bakker, der kun er forskellige på én ting
 const fair=gar.trays.some((a,i)=>gar.trays.some((b,j)=>j>i&&a.filter((v,k)=>v!==b[k]).length===1));
 renderGarden(e);const best=Math.max(...gar.res);
 if(best>=10){e.grown=true;skill('planter',e.trials<=2);if(fair&&S.grade>=4)stars('fair','Et fair forsøg i drivhuset');$('#gmsg').textContent=tr('Den plante gror perfekt! Nu ved vi, hvad planterne har brug for.');sfx('win');setTimeout(()=>{closeModal();checkMission();},1800);}
 else{$('#gmsg').textContent=tr('Ingen af planterne blev rigtig store. Prøv at ændre på bakkerne.');if(e.trials>=2)say('Pip',MIS.find(m=>m.id==='garden').hints()[e.trials%3]);}
}

/* ---------- regn og søjlediagram ---------- */
const RAIN=[10,15,30,45,40,20,25,15];
function openRain(){
 const g=G(),r=g.rain;const task=r==='max'?tr('Frøene skal have meget vand. Tryk på den uge, hvor det regnede mest.'):r==='avg'?tr('Frøene trives bedst i en helt almindelig uge. Tryk på den uge, hvor regnen var lig med gennemsnittet.'):`${tr('Frøene skal have mellem')} ${r[0]} ${tr('og')} ${r[1]} mm ${tr('regn. Tryk på en uge, der passer.')}`;
 const step=S.grade===2?5:S.grade===3?10:5,max=50,H2=200;
 const bars=RAIN.map((v,i)=>`<g data-act="rainpick" data-i="${i}" style="cursor:pointer"><rect x="${50+i*44}" y="${20+H2-v/max*H2}" width="32" height="${v/max*H2}" fill="#4aa8d8" stroke="#1d5c88"/>${S.grade===2?[...Array(v/5)].map((_,k)=>`<line x1="${50+i*44}" x2="${82+i*44}" y1="${20+H2-(k+1)*H2/10}" y2="${20+H2-(k+1)*H2/10}" stroke="#fff"/>`).join(''):''}<rect x="${46+i*44}" y="10" width="40" height="${H2+40}" fill="transparent"/><text x="${66+i*44}" y="${H2+38}" text-anchor="middle" font-size="13">${tr('uge')} ${i+1}</text></g>`).join('');
 const axis=[...Array(max/step+1)].map((_,k)=>`<text x="40" y="${24+H2-k*step/max*H2}" text-anchor="end" font-size="12">${S.grade===2?'':k*step}</text><line x1="44" x2="410" y1="${20+H2-k*step/max*H2}" y2="${20+H2-k*step/max*H2}" stroke="#ddd"/>`).join('');
 openModal('rain',`<h2>${tr('Vejrstationen')}</h2><p>${tr('Pip har målt regnen i otte uger.')} ${S.grade===2?tr('Hver klods er 5 mm regn.'):tr('Tallene i siden er mm regn.')}</p><p><b>${task}</b></p>
 <svg viewBox="0 0 420 270" style="width:100%;max-height:300px;background:#fff;border-radius:12px">${axis}${bars}</svg><p id="rmsg" style="font-weight:700;min-height:1.4em"></p>
 <div class="acts"><button class="pri" data-act="close">${tr('Luk')}</button></div>`);
}
function rainPick(i){
 const r=G().rain,v=RAIN[i];const ok=r==='max'?v===45:r==='avg'?v===25:v>=r[0]&&v<=r[1];skill('soejle',ok);
 if(ok){unlock('soejle');sfx('win');$('#rmsg').textContent=`${tr('Rigtigt! I uge')} ${i+1} ${tr('regnede det')} ${v} mm. ${tr('Sora sår frøene ude på marken.')}`;S.inv.groent=(S.inv.groent||0)+4;floater(S.px,S.py-1,'+4 '+tr('grøntsager'));setTimeout(()=>{closeModal();checkMission();},1800);}
 else{$('#rmsg').textContent=`${tr('Uge')} ${i+1}: ${v} mm. ${tr('Det passer ikke helt. Prøv en anden uge.')}`;}
}

/* ---------- gryden ---------- */
let rcpAmt=null;
function openRecipe(){
 const r=G().rcp;rcpAmt=rcpAmt||r.ing.map(()=>0);
 const name={baer:'bær',groent:'grøntsager',vand:r.unit};
 openModal('recipe',`<h2>${tr('Bærsuppe')}</h2><p>${tr('Opskrift til')} <b>${r.base} ${tr('personer')}</b>: ${r.ing.map(([k,v])=>`${fmtQ(v)} ${tr(name[k])}`).join(', ')}.</p>
 <p>${tr('Lav suppe til')} <b>${r.to} ${tr('personer')}</b>. ${tr('Du har')} ${S.inv.baer} ${tr('bær og')} ${S.inv.groent||0} ${tr('grøntsager')}.</p>
 ${r.ing.map(([k],i)=>`<div class="stepper"><span style="min-width:110px">${k==='vand'?'':IC[k]} ${tr(name[k])}</span><button data-act="rcp" data-i="${i}" data-d="-1">−</button><output>${fmtQ(rcpAmt[i])}</output><button data-act="rcp" data-i="${i}" data-d="1">+</button></div>`).join('')}
 <p id="cmsg" style="font-weight:700;min-height:1.4em"></p><div class="acts"><button data-act="close">${tr('Luk')}</button><button class="pri" data-act="cook">${tr('Kog suppen')}</button></div>`);
}
function cook(){
 const r=G().rcp,f=r.to/r.base;const need=r.ing.map(([k,v])=>v*f);
 if(rcpAmt[0]>S.inv.baer||rcpAmt[1]>(S.inv.groent||0)){$('#cmsg').textContent=tr('Du har ikke nok bær eller grøntsager. Saml flere først.');return;}
 const bad=r.ing.map(([k],i)=>Math.abs(rcpAmt[i]-need[i])<1e-6?null:(rcpAmt[i]<need[i]?`${tr('for lidt')} ${tr(k==='vand'?'vand':k==='baer'?'bær':'grøntsager')}`:`${tr('for meget')} ${tr(k==='vand'?'vand':k==='baer'?'bær':'grøntsager')}`)).filter(Boolean);
 skill('opskrift',!bad.length);
 if(!bad.length){S.inv.baer-=rcpAmt[0];S.inv.groent-=rcpAmt[1];S.inv.suppe=(S.inv.suppe||0)+r.to;rcpAmt=null;unlock('opskrift');sfx('win');closeModal();floater(S.px,S.py-1,`+${r.to} ${tr('portioner suppe')}`);say('Malik','Den smager præcis som den skal! Og der er nok til alle.');checkMission();}
 else{$('#cmsg').textContent=`${tr('Smagsprøve')}: ${bad.join(', ')}.`;}
}
Object.assign(ACT_EXTRA,{levgo:()=>levGo(),gset:b=>{gar.trays[+b.dataset.t][+b.dataset.i]=+b.dataset.j;gar.res=null;renderGarden(gar.e);},ggo:()=>gardenGo(),
 rainpick:b=>rainPick(+b.dataset.i),rcp:b=>{const r=G().rcp,i=+b.dataset.i;rcpAmt[i]=Math.max(0,rcpAmt[i]+(+b.dataset.d)*(r.ing[i][0]==='vand'?r.step:1));openRecipe();},cook:()=>cook()});
