'use strict';
/* Lysø – knapper, menuer, start og hovedløkke */
$('#icMad').innerHTML=IC.mad;$('#icVar').innerHTML=IC.varme;$('#icBook').innerHTML=IC.book;$('#icHam').innerHTML=IC.ham;
$('#icGear').innerHTML=IC.gear;$('#icBulb').innerHTML=IC.bulb;$('#icEat').innerHTML=IC.baer;$('#pipSpeak').innerHTML=IC.spk;
const FOODS=['suppe',...FOODKEYS.filter(k=>k!=='suppe'),'baer'];
const ACT={
 close:()=>closeModal(),
 newgame:()=>{const slot=freeSlot();if(!slot){toast(tr('Der er allerede 4 øer på enheden. Slet en først.'));return;}curSlot=slot;const s=newState({grade:selGrade,name:$('#nm').value.trim(),color:selColor,tts:$('#ttsChk').checked});s.lang=selLang;startGame(s,true);},
 cont:b=>{curSlot=b.dataset.slot||'slot1';const s=loadSave(curSlot);if(s)startGame(s,false);},
 importfile:()=>{const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';inp.onchange=()=>{const f=inp.files&&inp.files[0];if(!f)return;f.text().then(t=>{const s=importIsland(t);if(!s){toast(tr('Filen er ikke en Lysø-ø.'));return;}const slot=freeSlot();if(!slot){toast(tr('Der er allerede 4 øer på enheden. Slet en først.'));return;}saveGame(s,slot);toast(tr('Øen er hentet ind.'));renderStart();});};inp.click();},
 exportfile:()=>{save();const f=exportIsland(S);const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([f.text],{type:'application/json'}));a.download=f.filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);toast(tr('Øen er gemt som fil.'));},
 pipNext:()=>nextSay(),
 speak:()=>{if(cur)speak(cur.text,true);},
 readpage:b=>{const c=CON.find(c=>c.id===b.dataset.id);speak(tr(c.t)+'. '+c.txt(S.concepts[c.id]),true);},
 book:()=>{if(modal)closeModal();openBook();},
 bookch:b=>{bookCh=+b.dataset.c;openBook();},
 build:()=>{if(build){build=null;renderBuild();}else openBuild();},
 btype:b=>{build.type=b.dataset.t;build.rect=null;renderBuild();},
 bcancel:()=>{build=null;renderBuild();},
 bplace:()=>placeBuild(),
 hint:()=>{const m=MIS[S.mission];const h=m?m.hints():['Kig i Feltdagbogen – der står alt det, du har opdaget.','Byg et bål, hvis du ikke har et, så I får det varmere om natten.'];const id=m?m.id:'end';const i=S.hint[id]||0;S.hint[id]=i+1;say('Pip',h[i%h.length]);},
 eat:()=>{if(S.mad>95){say('Pip','Du er helt mæt.');return;}const k=FOODS.find(k=>(S.inv[k]||0)>0);if(!k){say('Pip','Du har ikke noget mad. Bærbuskene har røde bær.');return;}S.inv[k]--;S.mad=Math.min(100,S.mad+20);sfx('pick');floater(S.px,S.py-1,'Mmm!');},
 compass:()=>say('Pip',S.grade>=4?'Kompasset viser N for nord, Ø for øst, S for syd og V for vest. Lejren ligger ved sydkysten, gletsjeren mod nord og vulkanen mod nordøst.':'Kompasset viser N for nord. Nord er opad. Gletsjeren ligger mod nord, og stranden ligger mod syd.'),
 morning:()=>morning(),
 settings:()=>openSettings(),
 setg:b=>{S.grade=+b.dataset.g;lastMis='';openSettings();save();},
 setlang:b=>{S.lang=b.dataset.l;lastMis='';lastInv='';applyLang();openSettings();save();},
 togtts:()=>{S.tts=!S.tts;openSettings();save();},togsnd:()=>{S.sound=!S.sound;openSettings();save();},togmusic:()=>{S.music=S.music===false;openSettings();save();},
 a11y:b=>{A11Y=a11yClick(A11Y,b.dataset.k,b.dataset.v);if(modal==='settings')openSettings();else renderStart();},
 whyans:b=>{const r=whyAnswer(S,b.dataset.id,+b.dataset.i,S.lang);$('#whymsg').textContent=r.text;sfx(r.right?'win':'creak');if(r.right){document.querySelectorAll('#modal [data-act=whyans]').forEach((x,i)=>{x.disabled=true;if(i===+b.dataset.i)x.classList.add('pri');});$('#whymsg').insertAdjacentHTML('afterend',`<div class="acts"><button class="pri" data-act="close">${tr('Spil videre')}</button></div>`);speak(r.text);}save();},
 teacher:()=>openModal('teacher',teacherHtml(S.lang)),printguide:()=>window.print(),
 voicehelp:()=>{pickVoice();openModal('voice',voiceHelpHtml(S.lang,undefined,voice?voice.name:undefined));},
 tomenu:()=>{save();closeModal();showStart();},
 parents:()=>openParents(),
 wipe:()=>{openModal('wipe',`<h2>${tr('Slet øen?')}</h2><p>${tr('Alt på denne ø bliver slettet fra enheden. Det kan ikke fortrydes.')}</p><div class="acts"><button class="pri" data-act="settings">${tr('Nej, behold den')}</button><button data-act="wipe2">${tr('Ja, slet')}</button></div>`);},
 wipe2:()=>{wipeGame(curSlot);closeModal();showStart();}
};
Object.assign(ACT,ACT_EXTRA);
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const f=ACT[b.dataset.act];if(f)f(b,e);});
function applyLang(){document.documentElement.lang=S.lang;document.querySelectorAll('[data-t]').forEach(el=>{if(!el.dataset.da)el.dataset.da=el.textContent;el.textContent=tr(el.dataset.da.trim());});$('#compass').innerHTML=compassSvg();}
function openSettings(){
 openModal('settings',`<h2>${tr('Menu')}</h2><label class="f">${tr('Klassetrin')}</label><div class="seg">${[2,3,4,5].map(g=>`<button data-act="setg" data-g="${g}" class="${S.grade===g?'on':''}">${gradeLbl(g)}</button>`).join('')}</div>
 <p class="small">${tr('Tal, hjælp og opgaver følger klassetrinnet. Du kan skifte når som helst.')}</p>
 <label class="f">${tr('Sprog')}</label><div class="seg"><button data-act="setlang" data-l="da" class="${S.lang==='da'?'on':''}">Dansk</button><button data-act="setlang" data-l="en" class="${S.lang==='en'?'on':''}">English</button></div>
 <div class="tog"><button class="sm" data-act="togtts">${tr(S.tts?'Slå oplæsning fra':'Slå oplæsning til')}</button><button class="sm" data-act="togsnd">${tr(S.sound?'Slå lyd fra':'Slå lyd til')}</button><button class="sm" data-act="togmusic">${tr(S.music!==false?'Slå musik fra':'Slå musik til')}</button></div>
 ${a11yHtml(A11Y,S.lang)}
 <p class="small">${tr('Oplæsning bruger kun en stemme, der er installeret på enheden.')} <button class="sm" data-act="voicehelp">${tr('Hjælp til oplæsning')}</button></p>
 <h3>${tr('Sådan spiller du')}</h3><p>${tr('Tryk på jorden for at gå, og tryk på ting for at bruge dem. På en computer kan du også gå med piletasterne og bruge ting med mellemrum. Spørg Pip, hvis du sidder fast.')}</p>
 <h3>${tr('Om spillet')}</h3><p class="small">${tr('Lysø er et gratis spil til 2.–5. klasse, bygget på udkastene til de nye fagplaner i matematik og natur/teknologi. Ingen reklamer, ingen konti, ingen sporing. Spillet gemmer kun på denne enhed og sender ingen data.')}</p>
 <div class="tog"><button class="sm" data-act="exportfile">${tr('Gem øen som fil')}</button></div><p class="small">${tr('Filen kan hentes ind igen på en anden enhed fra startmenuen.')}</p>
 <div class="acts"><button data-act="wipe">${tr('Slet øen')}</button><button data-act="parents">${tr('Til voksne')}</button><button data-act="tomenu">${tr('Til startmenuen')}</button><button class="pri" data-act="close">${tr('Spil videre')}</button></div>`);
}
/* oversigt til lærere og forældre – kun ud fra det, der er gemt på enheden */
function openParents(){
 const rows=CON.map(c=>`<tr><td>${c.ch}. ${tr(CHAP[c.ch].title)}</td><td>${tr(c.t)}</td><td>${S.concepts[c.id]?`${tr('Opdaget dag')} ${S.concepts[c.id].day}`:'–'}</td></tr>`).join('');
 const sk=Object.entries(S.skill).map(([k,v])=>{const c=CON.find(c=>c.id===k);return`<li>${tr(c?c.t:k)}: ${v.lvl>0?tr('går let'):v.lvl<0?tr('lidt svært – Pip giver ekstra tip og hjælp'):tr('passende')}</li>`;}).join('');
 openModal('parents',`<h2>${tr('Til lærere og forældre')}</h2>
 <p>${tr('Her kan du se, hvad barnet har opdaget. Der er ingen karakterer. Oplysningerne findes kun på denne enhed.')}</p>
 <p>${tr('Klassetrin')}: <b>${gradeLbl(S.grade)}</b> · ${tr('Dage på øen')}: <b>${S.day}</b> · ${tr('Kapitler klaret')}: <b>${S.chDone.length}</b> · <span class="stars">${tr('Stjerner')}: ${S.stars.length}</span></p>
 ${S.why&&Object.keys(S.why).length?`<p>${tr('Forklarede hvorfor')}: <b>${Object.values(S.why).filter(w=>w.first).length} ${tr('af')} ${Object.keys(S.why).length}</b> ${tr('rigtigt i første forsøg')}.</p>`:''}
 <table class="tbl"><thead><tr><th>${tr('Kapitel')}</th><th>${tr('Begreb')}</th><th>${tr('Status')}</th></tr></thead><tbody>${rows}</tbody></table>
 ${sk?`<h3>${tr('Tilpasning undervejs')}</h3><ul>${sk}</ul>`:''}
 <h3>${tr('Snak om det bagefter')}</h3><p>${tr('Spørg fx: Hvad byggede du i dag? Hvordan fandt du ud af, hvor mange stammer du skulle bruge? Hvorfor holdt broen – eller hvorfor faldt den?')}</p>
 <div class="acts"><button data-act="teacher">${tr('Lærervejledning')}</button><button class="pri" data-act="close">${tr('Luk')}</button></div>`);
}
/* ---------- start ---------- */
let A11Y=loadA11y();applyA11y(A11Y); // v2: accessibility settings per device (src/ui/a11y.ts)
let selGrade=3,selColor=COLORS[0],selLang='da';
function showStart(){demo=true;S=newState({grade:3});S.open=[1,2,3,4,5];placeNpcs();reindex();initGoats();buildFog(S.open);build=null;renderBuild();queue=[];cur=null;$('#pip').hidden=true;showHud(false);$('#start').hidden=false;renderStart();}
let langPicked=false;
function renderStart(){
 const slots=listSlots(),sv=slots.length?loadSave(slots[0].slot):null;if(sv&&sv.lang&&!langPicked)selLang=sv.lang;S.lang=selLang;[...$('#langs').children].forEach(x=>x.classList.toggle('on',x.dataset.l===selLang));applyLang();$('#nm').placeholder=tr('Fx Feltforsker');$('#contBox').innerHTML=(slots.length?`<label class="f">${tr(slots.length>1?'Øerne på denne enhed':'Din ø')}</label>`+slots.map(s=>`<button class="pri" data-act="cont" data-slot="${s.slot}" style="width:100%;margin-bottom:6px">${tr('Fortsæt')}${s.name?': '+esc(s.name):''} (${gradeLbl(s.grade)}, ${tr('dag')} ${s.day})</button>`).join('')+`<p class="small" style="text-align:center">${tr('eller start en ny ø herunder')}</p>`:'')+`<p style="text-align:center;margin:0 0 4px"><button class="sm" data-act="importfile">${tr('Hent en ø fra en fil')}</button></p>`;
 $('#grades').innerHTML=[2,3,4,5].map(g=>`<button data-g="${g}" class="${selGrade===g?'on':''}">${gradeLbl(g)}</button>`).join('');
 $('#colors').innerHTML=COLORS.map(c=>`<button class="sw ${selColor===c?'on':''}" data-c="${c}" style="background:${c}" aria-label="Farve"></button>`).join('');
 $('#ttsChk').checked=selGrade===2;
 const ab=$('#a11yStart');if(ab)ab.innerHTML=a11yHtml(A11Y,selLang,false);}
$('#grades').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;selGrade=+b.dataset.g;$('#ttsChk').checked=selGrade===2;[...$('#grades').children].forEach(x=>x.classList.toggle('on',x===b));});
$('#colors').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;selColor=b.dataset.c;[...$('#colors').children].forEach(x=>x.classList.toggle('on',x===b));});
$('#langs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;selLang=b.dataset.l;langPicked=true;renderStart();});
function startGame(s,fresh){
 S=s;demo=false;placeNpcs();reindex();initGoats();buildFog(S.open);unstick();if(fresh)spawnShells(6);$('#start').hidden=true;showHud(true);lastMis='';lastInv='';queue=[];cur=null;applyLang();
 if(fresh){say('Pip','Hej! Jeg er Pip, din lille måledrone. Jeg kører på solceller, så om natten bliver jeg søvnig.');
  say('Pip','Velkommen til Lysø! Øen er skabt af en vulkan under havet. Ingen har boet her før, så vi skal bygge alt fra bunden. Det meste af øen er stadig skjult i tåge.');
  say('Pip','Tryk på jorden for at gå. Tryk på et træ, en sten eller en busk for at samle. Du kan også bruge piletasterne og mellemrum.');}
 else say('Pip',`${tr('Velkommen tilbage! Det er dag')} ${S.day} ${tr('på Lysø')}.`);
 save();
}
let last=performance.now();
// v2: fixed 1/60 s game steps that follow real time (src/engine/loop.ts) – slow devices no longer slow the game down
const music=new Music(); // v2: music composed by the game (src/audio)
const ambience=new Ambience();let ambT=1,ambMix=null; // v2: waves, wind, lava, birds, campfire
const clock=new FixedClock(),quality=new QualityGovernor(()=>{maxDpr=1;resize();terrainGL.setResolution(1);});
function loop(ts){const real=Math.max(0,(ts-last)/1000);last=ts;frameDt=Math.min(1,real);if(S){clock.advance(real,update);quality.sample(clock.frameTime,frameDt);render();music.update(demo?1:reg[I(clamp(Math.floor(S.px),0,W-1),clamp(Math.floor(S.py),0,H-1))],!demo&&S.dayT>=DUSK,!!S.sound&&S.music!==false);ambT+=frameDt;if(ambT>.25){ambT=0;const f=demo?null:E('fire');ambMix=demo?ambienceMix(30,48):ambienceMix(S.px,S.py,{night:S.dayT>=DUSK-20,fireDist:f?Math.hypot(f.x+.5-S.px,f.y+.5-S.py):undefined});if(!demo&&ambMix){const k=LIFE.stormK();if(k)ambMix.wind=Math.max(ambMix.wind,k);}}ambience.update(ambMix,!!S.sound);if(!demo){hudT+=frameDt;if(hudT>.15){hudT=0;hud();}}}requestAnimationFrame(loop);}
// v2: the storybook look (src/render/storybook.ts) – default; ?style=classic shows the v1 drawings
if(SB.STORYBOOK){document.body.classList.add('sb');SB.installPuzzleStyle();
 drawPerson=SB.person;drawPip=SB.pip;drawGoat=SB.goat;treeSprite=SB.tree;rockSprite=SB.rock;bushSprite=SB.bush;stumpSprite=SB.stump;drawBalloon=SB.balloon;
 drawHut=h=>at(h.x,h.y,c=>{SB.hut(c,h,S.dayT>DUSK,!!E('lamp'));label(c,h.built?tr('Hytte'):`${h.got} / ${h.need} ${tr('brædder')}`,h.w*24,h.built?-26:-8,h.built?13:17);});
 const K=(k,f)=>{KINDS[k].draw=f;};
 K('tent',e=>at(e.x,e.y,c=>SB.tent(c)));
 K('saw',e=>at(e.x,e.y,c=>{SB.saw(c);label(c,tr('Savbuk'),24,-14,12);}));
 K('sign',e=>at(e.x,e.y,c=>SB.sign(c,tr('BRO?'))));
 K('bridge',e=>at(e.x,e.y,c=>SB.bridge(c,e.w||2)));
 K('fire',e=>at(e.x,e.y,c=>{const lit=S.dayT>DUSK-20;SB.fire(c,lit,tNow);if(lit&&Math.random()<.15)burst(e.x+.5,e.y+.3,'#ffb347',1,1.5);}));
 K('fold',e=>at(e.x,e.y,c=>SB.fold(c,e.w,e.h)));
 K('spring',e=>at(e.x,e.y,c=>SB.spring(c,!E('boulder'),tNow)));
 K('boulder',e=>at(e.x,e.y,c=>{SB.boulder(c);label(c,tr('Kampesten'),24,-12,12);}));
 K('greenhouse',e=>at(e.x,e.y,c=>{SB.greenhouse(c,e.w,e.h,!!e.grown);label(c,tr('Drivhus'),e.w*24,-e.h*48*.3,13);}));
 K('wstation',e=>at(e.x,e.y,c=>{SB.wstation(c,tNow);label(c,tr('Vejrstation'),24,-8,12);}));
 K('pot',e=>at(e.x,e.y,c=>{SB.pot(c,tNow);label(c,tr('Gryde'),24,-6,12);}));
 K('sample',e=>at(e.x,e.y,c=>{SB.sample(c,e.id,tNow+e.x);label(c,'?',24,4,16);}));
 K('shop',e=>at(e.x,e.y,c=>{SB.shop(c);label(c,tr('Værksted'),24,-6,12);}));
 K('solar',e=>at(e.x,e.y,c=>SB.solar(c,S.dayT<DUSK,tNow,e.x)));
 K('wind',e=>at(e.x,e.y,c=>SB.wind(c,tNow,e.x)));
 K('battery',e=>at(e.x,e.y,c=>{const p=power();SB.battery(c,clamp(p.stored/Math.max(1,p.capT),0,1));label(c,tr('Batteri'),24,-4,12);}));
 K('fyr',e=>at(e.x,e.y,c=>{SB.fyr(c,!!S.fyrLit,tNow);label(c,tr('Vejrfyret'),24,-72,13);}));
 K('varde',e=>at(e.x,e.y,c=>{SB.varde(c);label(c,tr('Varde'),24,-8,12);}));
 K('stake',e=>at(e.x,e.y,c=>{SB.stake(c);label(c,e.lbl,24,-6,12);}));
 K('phut',e=>at(e.x,e.y,c=>{SB.phut(c,!!e.built,S.dayT>DUSK);if(e.built&&Math.random()<.1)burst(e.x+1.55,e.y,'#e9ecef',1,1);label(c,tr(e.built?'Polarhytte':'Polarhytte?'),48,-6,13);}));
 K('raftsite',e=>at(e.x,e.y,c=>{SB.raftsite(c,!!S.raft,tr('Flåde?'));if(S.raft)label(c,tr('Flåde'),24,4,12);}));
 K('dock',e=>at(e.x,e.y,c=>{SB.dock(c,tNow);label(c,tr('Molen'),-110,10,13);}));
 K('balloon',e=>{const up=!!S.balloonUp;at(e.x,e.y,c=>{SB.balloonBase(c,up,tNow);label(c,tr('Ballonsonde'),24,-4,12);});if(up)at(e.x,e.y-4.2+Math.sin(tNow*.8)*.15,c=>SB.balloon(c,1));});
}
// v2: free building after chapter 5 (src/content/freebuild.ts)
installFreeBuild({BUILDS,KINDS,HOOKS,S:()=>S,at,addEnt,say:(w,t)=>say(w,t),aTxt,isNight:()=>S.dayT>DUSK-20,tNow:()=>tNow});
// v2: better tools and island events – storm, supply boat, whale (src/content/islandlife.ts)
const LIFE=installIslandLife({S:()=>S,ACT,HOOKS,openModal,modal:()=>modal,say:(w,t)=>say(w,t),sfx,stars,unlock,CON,at,tNow:()=>tNow,isOpen,camp:{x:28,y:41},save});
// v2: chapters 6 and 7 – the storm and the reef (src/content/chapters67.ts)
const CH67=installChapters67({S:()=>S,MIS,CON,CHAP,KINDS,ACT,openModal,closeModal,say:(w,t)=>say(w,t),sfx,stars,unlock,checkMission,skill,E,addEnt,at,label,buildable:(x,y)=>buildable(x,y),moveNpc,camp:CAMP,tNow:()=>tNow});
$('#icTool').innerHTML='<svg viewBox="0 0 48 48" width="24" height="24" aria-hidden="true"><path d="M30 6l4 2-16 36-4-2z" fill="#9b6a3c" stroke="#1f2a2e" stroke-width="3"/><path d="M24 10c6-6 16-4 18 4-6 0-11 2-14 6z" fill="#b8c2cc" stroke="#1f2a2e" stroke-width="3"/></svg>';
if(!terrainGL.ready)buildTerrain();showStart();requestAnimationFrame(loop);
window.__lyso={ch67:CH67,get S(){return S},walkable,bfs,ter,T,W,H,BX,BY,isEast,buildable,ACT,tap,G,sleep,interact,entityAt,E,addEnt,setPos:(x,y)=>{S.px=x;S.py=y;},tideVal,reg,MIS,CON,checkMission,get DOCK(){return DOCK},get BAL(){return BAL},get TARGETS(){return typeof TARGETS!=="undefined"?TARGETS:null}};

/* bundlinjens højde styrer, hvor Pip og opgaven står på smalle skærme */
if(window.ResizeObserver){const hb=()=>{const h=Math.max($('#bl').offsetHeight,$('#br').offsetHeight);document.documentElement.style.setProperty('--hudb',h+'px');};
 const ro=new ResizeObserver(hb);ro.observe($('#bl'));ro.observe($('#br'));}
