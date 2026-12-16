'use strict';
/* Lysø – kerne: tilstand, regler, input, opdatering, tegning, HUD, gem. */
const TEAM=4; // DAY, DUSK, TIDE_P: src/engine/time.ts
const fmt=n=>String(n).replace('-','−');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const COLORS=['#e8833a','#2d7dd2','#8e44ad','#2b9348','#d62839'];
/* klassetrin: hvert kapitel tilføjer sine egne tal her */
const GR=GRADES; // v2: all grade numbers in src/content/grades.ts
const G=()=>GR[S.grade];
const IC={
 stamme:'<svg class="i" viewBox="0 0 24 24"><rect x="2" y="7" width="17" height="10" rx="3" fill="#8b5a2b"/><ellipse cx="19" cy="12" rx="3" ry="5" fill="#d9a86a" stroke="#8b5a2b"/><ellipse cx="19" cy="12" rx="1.2" ry="2" fill="none" stroke="#8b5a2b"/></svg>',
 braedt:'<svg class="i" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="5" rx="1" fill="#d9a86a" stroke="#8b5a2b"/><rect x="2" y="13" width="20" height="5" rx="1" fill="#e6b97b" stroke="#8b5a2b"/></svg>',
 sten:'<svg class="i" viewBox="0 0 24 24"><path d="M3 17l3-8 6-3 7 3 2 8-6 3H8z" fill="#8a8f96" stroke="#5a5f66"/><path d="M6 9l6-3 7 3" fill="none" stroke="#b5bac0" stroke-width="2"/></svg>',
 baer:'<svg class="i" viewBox="0 0 24 24"><path d="M12 3c2 2 4 2 6 1" stroke="#2f6b3a" stroke-width="2" fill="none"/><circle cx="8" cy="14" r="5" fill="#d9365b"/><circle cx="16" cy="15" r="5" fill="#b8264a"/><circle cx="12" cy="8" r="4" fill="#e24a6b"/></svg>',
 skal:'<svg class="i" viewBox="0 0 24 24"><path d="M12 20L3 10a9 9 0 0118 0z" fill="#f6dcd2" stroke="#c99a8c"/><path d="M12 20L7 6M12 20V4M12 20l5-14" stroke="#c99a8c"/></svg>',
 maelk:'<svg class="i" viewBox="0 0 24 24"><path d="M8 3h8v4l2 3v11H6V10l2-3z" fill="#fff" stroke="#6c7a89"/><rect x="6" y="12" width="12" height="5" fill="#2d7dd2"/></svg>',
 mad:'<svg class="i" viewBox="0 0 24 24"><path d="M3 11h18a9 9 0 01-18 0z" fill="#d9a86a" stroke="#8b5a2b"/><circle cx="9" cy="9" r="2.5" fill="#d9365b"/><circle cx="14" cy="8.5" r="2.5" fill="#b8264a"/></svg>',
 varme:'<svg class="i" viewBox="0 0 24 24"><path d="M12 2c4 5 6 8 6 12a6 6 0 01-12 0c0-3 2-5 3-7 1 2 2 3 3 3 0-3-1-5 0-8z" fill="#e8833a"/><path d="M12 12c2 2 3 3 3 5a3 3 0 01-6 0c0-2 2-3 3-5z" fill="#ffd36b"/></svg>',
 book:'<svg class="i" viewBox="0 0 24 24"><path d="M4 4h7a2 2 0 012 2v14a2 2 0 00-2-2H4z" fill="#6fa35a"/><path d="M20 4h-7a2 2 0 00-2 2v14a2 2 0 012-2h7z" fill="#86b35c"/></svg>',
 ham:'<svg class="i" viewBox="0 0 24 24"><rect x="10.5" y="9" width="3" height="13" rx="1" fill="#8b5a2b"/><rect x="5" y="3" width="14" height="7" rx="2" fill="#5a5f66"/></svg>',
 gear:'<svg class="i" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" stroke="#1f2a2e" stroke-width="3" stroke-linecap="round"/></svg>',
 bulb:'<svg class="i" viewBox="0 0 24 24"><path d="M12 2a7 7 0 00-4 12.7V18h8v-3.3A7 7 0 0012 2z" fill="#ffd84a" stroke="#c98a00"/><rect x="8" y="19" width="8" height="3" rx="1" fill="#8a8f96"/></svg>',
 spk:'<svg class="i" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z" fill="#1f2a2e"/><path d="M16 8a5 5 0 010 8M18.5 5.5a9 9 0 010 13" stroke="#1f2a2e" stroke-width="2" fill="none"/></svg>',
 star:'<svg class="i" viewBox="0 0 24 24"><path d="M12 2l3 7 7 .6-5.3 4.6L18.4 21 12 17.3 5.6 21l1.7-6.8L2 9.6 9 9z" fill="#ffd84a" stroke="#c98a00"/></svg>'
};
const INV=[['stamme','Stammer'],['braedt','Brædder'],['sten','Sten'],['baer','Bær'],['skal','Skaller'],['maelk','Mælk']];
const BASEINV=['stamme','braedt','sten','baer'];

/* registre, som kapitlerne fylder ud */
const KINDS={};   // ting på kortet: {block, use, draw, foot}
const BUILDS={};  // ting man kan bygge fra Byg-menuen
const MIS=[];     // alle opgaver i rækkefølge
const CON=[];     // sider i Feltdagbogen
const CHAP={};    // kapitler
const ACT_EXTRA={};
const FOODKEYS=['maelk','fisk'];
const HOOKS={morning:[],night:[],tick:[],start:[],overlay:[],bookActs:[]};

let S=null,demo=true,objAt=new Map(),entGrid=new Int16Array(W*H),goats=[],floaters=[],acting=null,path=null,pending=null,build=null,modal=null;
let saveT=0,hudT=0,missT=0,nightNag=0;
const KEY='lyso-gem-v2';
function newState(o){
 const s={v:2,grade:o.grade||3,name:o.name||'',color:o.color||COLORS[0],tts:!!o.tts,sound:true,lang:'da',day:1,dayT:15,gt:0,px:CAMP.x+.5,py:CAMP.y+.5,face:1,
  mad:90,varme:90,inv:{stamme:0,braedt:0,sten:0,baer:4,skal:0,maelk:0},stats:{chopped:0,shells:0},mission:0,missionShown:-1,
  concepts:{},stars:[],open:[1],chDone:[],ents:[],hint:{},low:false,objs:genObjs(),skill:{},parentPin:''};
 s.ents.push({k:'tent',...POS.tent},{k:'saw',...POS.saw},{k:'sign',...POS.sign});
 HOOKS.start.forEach(f=>f(s));
 return s;
}
const E=k=>S.ents.find(e=>e.k===k);
const ES=k=>S.ents.filter(e=>e.k===k);
function addEnt(e){S.ents.push(e);rebuildGrid();return e;}
function delEnt(e){S.ents.splice(S.ents.indexOf(e),1);rebuildGrid();}
function rebuildGrid(){entGrid.fill(-1);S.ents.forEach((e,n)=>{if(e.hidden)return;const w=e.w||1,h=e.h||1;for(let y=e.y;y<e.y+h;y++)for(let x=e.x;x<e.x+w;x++)if(inMap(x,y))entGrid[I(x,y)]=n;});}
function reindex(){objAt=new Map();for(const o of S.objs)objAt.set(I(o.x,o.y),o);rebuildGrid();}
let curSlot='slot1'; // v2: up to four islands per device (src/engine/save.ts)
function save(){if(demo)return;saveGame(S,curSlot);}
function loadSave(slot){const s=loadGame(slot||curSlot);return s&&s.v===2?s:null;}

/* ---------- regler for felter ---------- */
const tideVal=()=>tideAt(S.gt);          // v2: rules in src/engine/time.ts
const tideRising=()=>tideRisingAt(S.gt);
const flooded=i=>floodedAt(i,tideVal());
const entAt=(x,y)=>{const n=entGrid[I(x,y)];return n>=0?S.ents[n]:null;};
const isOpen=(x,y)=>S.open.includes(reg[I(x,y)]);
function walkable(x,y){
 if(!inMap(x,y))return false;const i=I(x,y),t=ter[i];
 if(!S.open.includes(reg[i]))return false;
 const e=entAt(x,y);
 if(e&&KINDS[e.k].walk)return true;
 if(t===T.SEA||t===T.LAVA||t===T.CRATER||t===T.RIVER||t===T.LAKE||t===T.ICE||t===T.CLIFF)return false;
 if(e&&KINDS[e.k].block!==false&&!(KINDS[e.k].block&&KINDS[e.k].block(e)===false))return false;
 const o=objAt.get(i);
 if(o){if(o.k==='bush')return false;if((o.k==='tree'||o.k==='rock'||o.k==='pine')&&o.st===0)return false;}
 return true;
}
function buildable(x,y,allowSnow){
 if(!inMap(x,y)||!isOpen(x,y))return false;const t=ter[I(x,y)];
 if(!(t===T.GRASS||t===T.SAND||t===T.FOREST||t===T.BASALT||(allowSnow&&t===T.SNOW)))return false;
 if(entAt(x,y))return false;const o=objAt.get(I(x,y));if(o&&(o.k==='bush'||o.st===0&&o.k!=='shell'))return false;
 if(NPCS.some(n=>Math.floor(n.x)===x&&Math.floor(n.y)===y))return false;
 return true;
}
const occupied=(x,y)=>!!entAt(x,y)||(Math.floor(S.px)===x&&Math.floor(S.py)===y);

/* ---------- personer ---------- */
const NPCS=[{id:'Ingrid',c:'#2d7dd2',hat:'#f2c230',role:'geolog'},{id:'Malik',c:'#6b4f9e',hat:'#e5533d',role:'ingeniør'},{id:'Sora',c:'#2b9348',hat:'#ffffff',role:'biolog'}];
function placeNpcs(){NPCS.forEach(n=>{const p=(S.npcPos&&S.npcPos[n.id])||POS[n.id];n.x=p.x;n.y=p.y;});}
function moveNpc(id,x,y){S.npcPos=S.npcPos||{};S.npcPos[id]={x,y};placeNpcs();}

/* ---------- lyd (lavet i browseren, intet hentes) ---------- */
let AC=null;
function sfx(n){
 if(!S||!S.sound||demo)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
 const t=AC.currentTime,tone=(f,d,st,type,v)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t+st);
  g.gain.setValueAtTime(0,t+st);g.gain.linearRampToValueAtTime(v||.12,t+st+.01);g.gain.exponentialRampToValueAtTime(.001,t+st+d);o.connect(g).connect(AC.destination);o.start(t+st);o.stop(t+st+d+.02);};
 const noise=(d,f,v)=>{const b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);
  const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();fl.type='lowpass';fl.frequency.value=f;g.gain.value=v;s.buffer=b;s.connect(fl).connect(g).connect(AC.destination);s.start(t);};
 if(n==='chop')noise(.12,1800,.25);
 if(n==='pick')tone(660,.12,0,'triangle'),tone(990,.15,.07,'triangle');
 if(n==='win')[523,659,784,1046].forEach((f,i)=>tone(f,.25,i*.09,'triangle',.14));
 if(n==='splash')noise(.6,900,.3);
 if(n==='creak')tone(110,.5,0,'sawtooth',.05),tone(90,.4,.2,'sawtooth',.05);
 if(n==='page')tone(880,.1,0,'sine'),tone(1320,.2,.08,'sine');
 if(n==='zap')tone(440,.08,0,'square',.06),tone(880,.12,.06,'square',.06);
 if(n==='whoosh')noise(.8,400,.25);
}

/* ---------- oplæsning: kun lokale stemmer på enheden ---------- */
let voice=null,voiceWarned=false;
function pickVoice(){if(!window.speechSynthesis)return;const L=S&&S.lang==='en'?/^en/i:/^da/i;const vs=speechSynthesis.getVoices().filter(v=>L.test(v.lang));voice=vs.find(v=>v.localService)||null;}
if(window.speechSynthesis){speechSynthesis.onvoiceschanged=pickVoice;}
function speak(t,force){
 if(!S||(!S.tts&&!force)||!window.speechSynthesis)return;pickVoice();
 if(!voice){if(!voiceWarned){voiceWarned=true;if(!modal)openModal('voice',voiceHelpHtml(S.lang));else toast(tr('Der er ingen dansk stemme installeret på denne enhed'));}return;} // v2: help for parents (src/ui/voiceHelp.ts)
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/−/g,S.lang==='en'?'minus ':'minus ').replace(/×/g,S.lang==='en'?' times ':' gange ').replace(/÷/g,S.lang==='en'?' divided by ':' delt med '));u.voice=voice;u.lang=voice.lang;u.rate=.95;speechSynthesis.speak(u);
}

/* ---------- oversættelse (engelsk som valg) ---------- */

const EN={};
const NUMRE=/[−-]?\d+(?:[.,]\d+)?/g;
const gradeLbl=g=>S&&S.lang==="en"?`Grade ${g}`:`${g}. klasse`;
const missEN=new Set(); // v2: Danish texts shown in the English game (checked by the automated tests)
let enWords=null,daWords=null;const words=t=>t.toLowerCase().match(/[a-zæøå]+/g)||[];
// a sentence built from already-translated pieces is English, not a miss
function looksEnglish(s){if(!enWords){enWords=new Set();daWords=new Set();for(const k in EN){words(k).forEach(w=>daWords.add(w));words(EN[k]).forEach(w=>enWords.add(w));}}
 let e=0,d=0;for(const w of words(s)){if(enWords.has(w)&&!daWords.has(w))e++;if(daWords.has(w)&&!enWords.has(w))d++;}return e>d;}
function trMiss(s){if(/[a-zæøå]{2}/i.test(s)&&!missEN.has(s)&&!looksEnglish(s)){missEN.add(s);if(import.meta.env.DEV)console.warn('Missing English:',s);}return s;}
function tr(s){if(!S||S.lang!=='en'||typeof s!=='string')return s;if(TRD.has(s))return s;const d=EN[s];if(d!==undefined)return d;const nums=s.match(NUMRE);if(!nums)return trMiss(s);const t=EN[s.replace(NUMRE,'#')];if(t===undefined)return trMiss(s);let i=0;return t.replace(/#/g,()=>nums[i++]);}

/* ---------- beskeder ---------- */
let queue=[],cur=null,pipTimer=0;
function say(who,text){queue.push({who,text:tr(text)});if(!cur)nextSay();}
function nextSay(){cur=queue.shift()||null;const el=$('#pip');
 if(!cur){el.hidden=true;if(window.speechSynthesis)speechSynthesis.cancel();return;}
 el.hidden=!!build;$('#pipWho').textContent=cur.who;$('#pipText').textContent=cur.text;$('#pipNext').textContent=queue.length?tr('Videre'):'OK';
 pipTimer=Math.max(9,cur.text.length*.09);speak(cur.text);}
function toast(t){const d=document.createElement('div');d.textContent=t;$('#toast').appendChild(d);setTimeout(()=>d.remove(),2600);}
function floater(x,y,txt){floaters.push({x,y,t:0,txt});}

/* ---------- tilpasning undervejs (v2: rules in src/engine/progress.ts) ---------- */
function skill(id,ok){if(PG.recordSkill(S,id,ok)==='down')setTimeout(()=>{const m=MIS[S.mission];if(m&&m.hints){const h=m.hints();say('Pip',`${tr('Her er et tip:')} ${tr(h[Math.min(h.length-1,1)])}`);}},700);}
const lvl=id=>PG.skillLevel(S,id);

/* ---------- opgaver og kapitler ---------- */
const PEV={say:(w,t)=>say(w,t),toast:t=>toast(tr(t)),sfx:n=>sfx(n),save:()=>save(),cheer:w=>{cheerUntil=tNow+1.8;cheerWho=w;},chapterDone:ch=>chapterDone(ch)};
function checkMission(){PG.checkMission(S,MIS,PEV);}
function stars(id,txt){if(!PG.awardStar(S,id,txt))return;toast(tr('Opdagelsesstjerne')+': '+tr(txt));sfx('win');}
function unlock(id,data){if(!PG.unlockConcept(S,id,data))return;const c=CON.find(c=>c.id===id);sfx('page');
 toast(tr('Ny side i Feltdagbogen')+': '+tr(c.t));say('Pip',`${tr('Nyt ord i Feltdagbogen')}: ${tr(c.t)}! ${tr('Tryk på Feltdagbog for at læse siden.')}`);save();
 if(WHY[id])queueWhy(id);}
// v2: why-questions – the child explains why the puzzle worked (src/content/why.ts); waits until no window is open
let whyWaiting=0;
function queueWhy(id){whyWaiting++;const show=()=>{if(demo||!S||(S.why&&S.why[id]&&S.why[id].done)){whyWaiting--;return;}if(modal||build){setTimeout(show,700);return;}whyWaiting--;openModal('why',whyHtml(id,S.lang));};setTimeout(show,2600);}
function chapterDone(ch){
 const r=PG.completeChapter(S,ch,CHAP);if(!r.first)return;const C=CHAP[ch],N=CHAP[ch+1];
 if(r.opened)buildFog(S.open);
 save();
 // v2: never replace a window the child has open – wait until it is closed
 const showDone=()=>{if(modal){setTimeout(showDone,500);return;}openModal('done',`<h2>${tr('Kapitel')} ${ch} ${tr('er klaret!')}</h2><p>${tr(C.doneText)}</p>
 <p>${tr('Dage på øen')}: <b>${S.day}</b> · ${tr('Sider i Feltdagbogen')}: <b>${Object.keys(S.concepts).length}</b> · <span class="stars">${tr('Stjerner')}: ${S.stars.length}</span></p>
 ${N?`<h3>${tr('Næste kapitel')}: ${tr(N.title)}</h3><p>${tr(N.teaser)}</p>`:`<p>${tr('Du har klaret hele Lysø! Tak fordi du var med på forskerholdet.')}</p>`}
 <div class="acts"><button data-act="book">${tr('Se Feltdagbogen')}</button><button class="pri" data-act="close">${tr('Spil videre')}</button></div>`);
 if(N)setTimeout(()=>{if(MIS[S.mission])checkMission();},400);};
 setTimeout(showDone,900);
}

/* ---------- feltdagbog ---------- */
let bookCh=1;
function openBook(){
 const chs=Object.keys(CHAP).map(Number).filter(c=>c===1||S.chDone.includes(c-1));
 if(!chs.includes(bookCh))bookCh=chs[chs.length-1];
 const list=CON.filter(c=>c.ch===bookCh),n=Object.keys(S.concepts).length;
 const h=`<h2>${tr('Feltdagbog')}${S.name?' – '+esc(S.name):''}</h2><p>${n} ${tr('af')} ${CON.length} ${tr('opdagelser')} · <span class="stars">${S.stars.length} ${tr('opdagelsesstjerner')}</span></p>
 <div class="seg" style="margin:8px 0 12px">${chs.map(c=>`<button class="sm ${c===bookCh?'on':''}" data-act="bookch" data-c="${c}">${c}. ${tr(CHAP[c].title)}</button>`).join('')}</div><div class="pages">`+
 list.map(c=>S.concepts[c.id]?`<div class="page"><svg class="ill" viewBox="0 0 200 110">${S.lang==="en"?c.svg.replace(/>Ø</g,">E<").replace(/>V</g,">W<"):c.svg}</svg><h4>${tr(c.t)}</h4><p>${c.txt(S.concepts[c.id])}</p><button class="sm" data-act="readpage" data-id="${c.id}">${IC.spk} ${tr('Læs op')}</button></div>`
  :`<div class="page lock">${tr('Endnu ikke opdaget')}</div>`).join('')+'</div>'+
 (S.stars.length?`<h3>${tr('Opdagelsesstjerner')}</h3>`+S.stars.map(s=>`<div>${IC.star} ${tr(s.txt)}</div>`).join(''):'')+
 `<div class="acts">${HOOKS.bookActs.map(f=>f()).join('')}<button data-act="parents">${tr('Til voksne')}</button><button class="pri" data-act="close">${tr('Luk')}</button></div>`;
 openModal('book',h);
}

/* ---------- modaler ---------- */
let modalTick=null,modalDraw=null;
function openModal(kind,html){modal=kind;modalTick=null;modalDraw=null;const m=$('#modal');m.innerHTML=`<div class="card">${html}</div>`;m.hidden=false;const b=m.querySelector('button.pri');if(b)b.focus({preventScroll:true});}
function closeModal(){modal=null;modalTick=null;modalDraw=null;$('#modal').hidden=true;$('#modal').innerHTML='';save();}

/* ---------- nat ---------- */
function trySleep(){if(S.dayT<DUSK-30){say('Pip','Det er stadig lyst. Vi sover, når det bliver aften – se på uret øverst.');return;}sleep();}
function shelterBonus(){let b=6,name='Teltet';HOOKS.night.forEach(f=>{const r=f();if(r&&r.b>b){b=r.b;name=r.name;}});return{b,name};}
function sleep(){
 const g=G(),need=TEAM*g.por;
 const eatB=Math.min(S.inv.baer,need);S.inv.baer-=eatB;let ate=eatB;
 for(const k of FOODKEYS){const n=Math.min(S.inv[k]||0,need-ate);if(n>0){S.inv[k]-=n;ate+=n;}}
 const sh=shelterBonus(),fireE=E('fire');let fire=0;
 const storm=EV.activeEvent(S,'storm'),et=EV.evText(S.lang); // v2: island events (src/content/events.ts)
 if(fireE){if(storm){const sf=EV.stormFire(S.inv.stamme);S.inv.stamme-=sf.use;fire=sf.heat;}else if(S.inv.stamme>=2){S.inv.stamme-=2;fire=6;}}
 const out0=g.out-(S.open.includes(4)&&S.ch4cold?2:0),out=out0-(storm?EV.STORM_COLD:0),inside=out+sh.b+fire;
 const madTxt=S.grade===2?`${tr('Holdet er')} ${TEAM} ${tr('forskere, og hver spiser')} ${g.por} ${tr('portioner')}: ${Array(TEAM).fill(g.por).join(' + ')} = ${need} ${tr('portioner')}.`
  :`${TEAM} ${tr('forskere')} × ${g.por} ${tr('portioner')} = ${need} ${tr('portioner')}.`;
 let dots='<div class="dots">';let left=ate;for(let i=0;i<TEAM;i++){dots+='<div>';for(let j=0;j<g.por;j++){dots+=`<span class="${left>0?'f':''}"></span>`;left--;}dots+='</div>';}dots+='</div>';
 const madRes=ate>=need?tr('I havde nok. Alle blev mætte!'):`${tr('I havde kun')} ${ate} ${tr('portioner. I vågner lidt sultne. Saml mere mad i morgen.')}`;
 const parts=[fmt(out0)].concat(storm?[fmt(-EV.STORM_COLD)]:[],[`${sh.b}`],fire?[`${fire}`]:[]);
 let tempTxt;
 if(S.grade===2)tempTxt=`${tr('Udenfor er der')} ${fmt(out0)} ${tr('grader')}.${storm?' '+et.stormNight(EV.STORM_COLD)+'.':''} ${tr(sh.name)} ${tr('giver')} ${sh.b} ${tr('grader mere')}${fire?(fire===6?tr(', og bålet giver 6 grader mere'):', +'+fire):''}.`;
 else tempTxt=`${out<0?tr('Frost! '):''}${tr('Udenfor')}: ${fmt(out0)} °C.${storm?' '+et.stormNight(EV.STORM_COLD)+' °C.':''} ${tr(sh.name)}: +${sh.b}${fire?'. '+tr('Bålet')+': +'+fire:''}. ${tr('Inde')}: ${parts.join(' + ').replaceAll('+ −','− ')} = ${fmt(inside)} °C.`;
 const tempRes=(inside>=14?tr('Det var en lun nat.'):`${tr('Det var en kold nat.')} ${!fireE?tr('Et bål giver 6 grader mere. Det koster 3 sten at bygge.'):!fire&&!storm?tr('Bålet manglede 2 stammer brænde.'):''}`)+(storm&&fireE?' '+(fire===6?et.fireFull:fire?et.fireHalf:et.fireNone):'');
 if(storm&&inside>=14)stars('storm','Klar til stormen');
 const y0=118-5*4.5,th=`<svg viewBox="0 0 60 160" width="44" height="120" style="float:right;margin-left:10px"><rect x="22" y="8" width="16" height="120" rx="8" fill="#fff" stroke="#1f2a2e" stroke-width="2"/><circle cx="30" cy="136" r="16" fill="#e5533d" stroke="#1f2a2e" stroke-width="2"/><rect x="25" y="${clamp(118-(inside+5)*4.5,14,118)}" width="10" height="${clamp((inside+5)*4.5,4,104)+10}" fill="#e5533d"/><path d="M38 ${y0}h8" stroke="#1f2a2e" stroke-width="2"/><text x="47" y="${y0+4}" font-size="10">0</text></svg>`;
 S.mad=ate>=need?100:Math.max(30,Math.round(100*ate/need));S.varme=clamp(40+(inside-8)*10,20,100);
 openModal('night',`<h2>${tr('Nat')} ${S.day} ${tr('på Lysø')}</h2><h3>${IC.mad} ${tr('Aftensmad')}</h3><p>${madTxt}</p>${dots}<p>${madRes}</p><h3>${IC.varme} ${tr('Varme')}</h3>${th}<p>${tempTxt}</p>${WK.numberLine(out0,(storm?[{v:-EV.STORM_COLD,label:fmt(-EV.STORM_COLD),col:'#2a6f97'}]:[]).concat([{v:sh.b,label:'+'+sh.b,col:'#9b6a3c'}],fire?[{v:fire,label:'+'+fire,col:'#e8833a'}]:[]),' °C')}<p>${tempRes}</p>
 <div class="acts" style="clear:both"><button class="pri" data-act="morning">${tr('God morgen!')}</button></div>`);
 speak(madTxt+' '+madRes+' '+tempTxt+' '+tempRes);
}
function morning(){
 S.day++;S.dayT=0;nightNag=0;for(const o of S.objs)if(o.st>0&&o.k!=='shell'&&!occupied(o.x,o.y)){o.st=0;if(o.k==='rock')o.u=2;}
 const notes=[];HOOKS.morning.forEach(f=>{const r=f();if(r)notes.push(r);});
 closeModal();say('Pip',`${tr('God morgen! Det er dag')} ${S.day}. ${tr('Træer, sten og bær er vokset frem igen.')} ${notes.join(' ')}`);save();
}

/* ---------- byggemenu ---------- */
function openBuild(){if(modal)return;const av=Object.keys(BUILDS).filter(k=>BUILDS[k].avail());const pref=av.find(k=>BUILDS[k].suggest&&BUILDS[k].suggest())||av[0]||'fire';
 build={type:pref,rect:null,drag:null};path=null;renderBuild();$('#pip').hidden=true;}
function rectInfo(r,snow){let bad=0;for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++)if(!buildable(x,y,snow))bad++;return{a:r.w*r.h,p:2*(r.w+r.h),bad};}
const aTxt=r=>S.grade===2?`${r.w*r.h} ${tr('felter')}`:S.grade===3?`${r.w} × ${r.h} = ${r.w*r.h} ${tr('felter')}`:`${tr('areal')} = ${r.w} × ${r.h} = ${r.w*r.h} ${tr('felter')}`;
const pTxt=r=>S.grade===2?`${2*(r.w+r.h)} ${tr('kanter')}`:S.grade===3?`${r.w} + ${r.h} + ${r.w} + ${r.h} = ${2*(r.w+r.h)} ${tr('kanter')}`:`${tr('omkreds')} = 2 × (${r.w} + ${r.h}) = ${2*(r.w+r.h)}`;
function renderBuild(){
 const b=build,el=$('#buildbar');document.body.classList.toggle('building',!!b);if(!b){el.hidden=true;if(cur)$('#pip').hidden=false;return;}el.hidden=false;
 const B=BUILDS[b.type];let info,can=false;
 if(!b.rect)info=tr(B.size?'Træk med fingeren eller musen på kortet for at tegne en firkant.':'Tryk på et felt på kortet, hvor det skal stå.')+' '+(B.cost?tr(B.cost()):'');
 else{const r=B.info(b.rect,rectInfo(b.rect,B.snow));info=r.html;can=r.can;}
 el.innerHTML=`<div class="types">${Object.keys(BUILDS).filter(k=>BUILDS[k].show()).map(k=>`<button class="sm ${b.type===k?'on':''}" data-act="btype" data-t="${k}" ${BUILDS[k].avail()?'':'disabled'}>${tr(BUILDS[k].label)}</button>`).join('')}</div>
 <div class="info">${info}</div><div class="row" style="justify-content:flex-end"><button data-act="bcancel">${tr('Luk')}</button><button class="pri" data-act="bplace" ${can?'':'disabled'}>${tr('Byg her')}</button></div>`;
}
function placeBuild(){const b=build;if(!b||!b.rect)return;const B=BUILDS[b.type];const r=B.info(b.rect,rectInfo(b.rect,B.snow));if(!r.can)return;B.place(b.rect,rectInfo(b.rect,B.snow));sfx('win');build=null;renderBuild();rebuildGrid();unstick();checkMission();save();}
// v2: never leave the player shut inside something just built (or loaded that way) – step out to the nearest free square
function unstick(){const x=Math.floor(S.px),y=Math.floor(S.py);if(walkable(x,y))return false;let best=null,bd=1e9;
 for(let r=1;r<12&&!best;r++)for(let yy=y-r;yy<=y+r;yy++)for(let xx=x-r;xx<=x+r;xx++){if(!walkable(xx,yy))continue;const d=Math.hypot(xx-x,yy-y);if(d<bd){bd=d;best={x:xx,y:yy};}}
 if(!best)return false;S.px=best.x+.5;S.py=best.y+.5;path=null;pending=null;acting=null;return true;}

/* ---------- input ---------- */
const keys={};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;keys[e.key.toLowerCase()]=true;
 if(e.key==='Escape'){if(modal&&modal!=='night')closeModal();else if(build){build=null;renderBuild();}}
 if((e.key===' '||e.key.toLowerCase()==='e')&&!modal&&!build&&!demo){e.preventDefault();interactNear();}});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
let camX=0,camY=0,TS=48,dpr=1,vw=0,vh=0,hover=null;
const cv=$('#cv'),ctx=cv.getContext('2d'),lightCv=document.createElement('canvas'),lctx=lightCv.getContext('2d');
let maxDpr=2,frameDt=1/60; // v2: lowered to 1 on slow devices (see QualityGovernor); real time of the last frame
function resize(){dpr=Math.min(maxDpr,devicePixelRatio||1);vw=innerWidth;vh=innerHeight;cv.width=vw*dpr;cv.height=vh*dpr;cv.style.width=vw+'px';cv.style.height=vh+'px';lightCv.width=Math.ceil(vw/2);lightCv.height=Math.ceil(vh/2);TS=Math.min(vw,vh)<600?40:52;}
addEventListener('resize',resize);resize();
function tileAt(e){return{x:Math.floor((e.clientX+camX)/TS),y:Math.floor((e.clientY+camY)/TS)};}
cv.addEventListener('pointerdown',e=>{
 if(demo||modal)return;const t=tileAt(e);
 if(build){const B=BUILDS[build.type];if(!B.size){build.rect={x:t.x,y:t.y,w:B.w||1,h:B.h||1};renderBuild();return;}build.drag=t;build.rect={x:t.x,y:t.y,w:1,h:1};cv.setPointerCapture(e.pointerId);renderBuild();return;}
 tap(t.x,t.y);
});
cv.addEventListener('pointermove',e=>{const t=tileAt(e);hover=t;
 if(build&&build.drag){const a=build.drag,mx=BUILDS[build.type].max||8;let x2=clamp(t.x,a.x-mx+1,a.x+mx-1),y2=clamp(t.y,a.y-mx+1,a.y+mx-1);
  build.rect={x:Math.min(a.x,x2),y:Math.min(a.y,y2),w:Math.abs(x2-a.x)+1,h:Math.abs(y2-a.y)+1};renderBuild();}});
cv.addEventListener('pointerup',()=>{if(build)build.drag=null;});
function entTiles(e){const t=[];for(let y=e.y;y<e.y+(e.h||1);y++)for(let x=e.x;x<e.x+(e.w||1);x++)t.push([x,y]);return t;}
function entityAt(x,y){
 if(!inMap(x,y))return null;
 for(const n of NPCS)if(Math.floor(n.x)===x&&Math.floor(n.y)===y&&isOpen(x,y))return{k:'npc',n,tiles:[[x,y]]};
 for(const g of goats)if(Math.floor(g.x)===x&&Math.floor(g.y)===y)return{k:'goat',g,tiles:[[x,y]]};
 const e=entAt(x,y);if(e&&KINDS[e.k].use)return{k:'ent',e,tiles:entTiles(e)};
 for(const f of HOOKS.tick)if(f.at){const r=f.at(x,y);if(r)return r;}
 const o=objAt.get(I(x,y));if(o&&isOpen(x,y)){if(o.k==='shell'&&flooded(I(x,y)))return null;if((o.k==='tree'||o.k==='rock'||o.k==='pine')&&o.st>0)return null;return{k:o.k,o,tiles:[[x,y]]};}
 return null;
}
function tap(x,y){
 if(!inMap(x,y))return;const en=entityAt(x,y);
 if(en){const goal=new Set();en.tiles.forEach(([tx,ty])=>{if(walkable(tx,ty))goal.add(I(tx,ty));
   [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{if(walkable(tx+dx,ty+dy))goal.add(I(tx+dx,ty+dy));});});
  if(near(en))return interact(en);
  const p=bfs(goal);if(p){path=p;pending=en;}else say('Pip','Derhen kan jeg ikke finde en vej.');return;}
 if(!isOpen(x,y)){say('Pip','Der er for meget tåge derovre. Vi farer vild, hvis vi går derind nu.');return;}
 if(walkable(x,y)){const p=bfs(new Set([I(x,y)]));if(p){path=p;pending=null;}}
 else if(ter[I(x,y)]===T.RIVER)say('Pip','Åen er for bred til at hoppe over. Vi skal have en bro – kig efter skiltet.');
}
function near(en){return en.tiles.some(([x,y])=>Math.hypot(S.px-(x+.5),S.py-(y+.5))<1.3);}
function bfs(goal){return findPath(I(Math.floor(S.px),Math.floor(S.py)),goal,walkable);} // v2: src/engine/path.ts
function interactNear(){
 let best=null,bd=9;
 for(let y=Math.floor(S.py)-2;y<=Math.floor(S.py)+2;y++)for(let x=Math.floor(S.px)-2;x<=Math.floor(S.px)+2;x++){const en=entityAt(x,y);if(!en)continue;
  const d=Math.hypot(S.px-x-.5,S.py-y-.5);if(near(en)&&d<bd){bd=d;best=en;}}
 if(best)interact(best);
}
const FLAVOR={Ingrid:['Lysø er kun få år gammel. Lavaen er størknet til sort sten.','Sandet er sort, fordi det er knust lavasten.','Gletsjeren er sne, der er presset sammen til is gennem mange år.'],
 Malik:['Trekanter er de stærkeste figurer i et byggeri.','Mål to gange, sav én gang!','En god ingeniør tester altid en model først.'],
 Sora:['Havfuglene gøder jorden, så mosset kan gro.','Gederne spiser mos og græs. De kan klatre næsten overalt.','Alt i naturen hænger sammen – planter, dyr og vejr.']};
function interact(en){
 path=null;pending=null;
 if(en.k==='npc'){const m=MIS[S.mission];if(m&&m.who===en.n.id){say(en.n.id,m.intro());return;}const l=FLAVOR[en.n.id];say(en.n.id,l[(S.day+S.stats.chopped)%l.length]);return;}
 if(en.k==='goat'){say('Pip','Mæh! Gederne er nysgerrige. '+(E('fold')?'De har det godt i folden.':'De skal have en fold, før de kan give mælk.'));return;}
 if(en.k==='ent'){KINDS[en.e.k].use(en.e);return;}
 if(en.use){en.use();return;}
 const o=en.o;
 if(o.k==='tree'||o.k==='pine'){acting={t:0,d:actTime(S,'chop',.8),o,kind:'chop'};return;}
 if(o.k==='rock'){acting={t:0,d:actTime(S,'mine',.7),o,kind:'mine'};return;}
 if(o.k==='bush'){if(o.st>0){say('Pip','Busken er tom. Der kommer nye bær i morgen.');return;}acting={t:0,d:actTime(S,'pick',.5),o,kind:'pick'};return;}
 if(o.k==='shell'){acting={t:0,d:.3,o,kind:'shell'};return;}
}
function finishAct(a){
 const o=a.o;
 if(a.kind==='chop'){const n=actYield(S,'chop',1);S.inv.stamme+=n;S.stats.chopped++;o.st=S.gt+150;floater(o.x+.5,o.y,`+${n} `+tr(n>1?'stammer':'stamme'));sfx('chop');burst(o.x+.5,o.y+.3,'#d9a86a',10);}
 if(a.kind==='mine'){const n=actYield(S,'mine',1);S.inv.sten+=n;o.u--;if(o.u<=0)o.st=S.gt+150;floater(o.x+.5,o.y,`+${n} `+tr('sten'));sfx('chop');burst(o.x+.5,o.y+.4,'#9aa0a6',8);}
 if(a.kind==='pick'){const n=actYield(S,'pick',3);S.inv.baer+=n;o.st=S.gt+120;floater(o.x+.5,o.y,`+${n} `+tr('bær'));sfx('pick');burst(o.x+.5,o.y+.2,'#e24a6b',6);}
 if(a.kind==='shell'){S.inv.skal++;S.stats.shells++;S.objs.splice(S.objs.indexOf(o),1);objAt.delete(I(o.x,o.y));floater(o.x+.5,o.y,'+1 '+tr('skal'));sfx('pick');}
 checkMission();
}

/* ---------- opdatering ---------- */
function spawnShells(n){
 const cand=[];for(let i=0;i<W*H;i++)if(ter[i]===T.TIDAL&&!flooded(i)&&!objAt.has(i)&&depth[i]>.08)cand.push(i);
 const present=S.objs.filter(o=>o.k==='shell').length;n=Math.min(n,20-present);
 for(let k=0;k<n&&cand.length;k++){const i=cand.splice(Math.floor(Math.random()*cand.length),1)[0];const o={k:'shell',x:i%W,y:(i/W)|0,st:0};S.objs.push(o);objAt.set(i,o);}
}
function initGoats(){goats=[];const f=E('fold');for(let i=0;i<3;i++){if(f)goats.push({x:f.x+.5+(i%f.w),y:f.y+.5+Math.min(f.h-1,(i/f.w)|0),tx:0,ty:0,t:0,w:0});else goats.push({x:POS.goats.x+i,y:POS.goats.y+(i%2),tx:0,ty:0,t:0,w:0});}}
function update(dt){
 if(demo)return;
 if(cur){pipTimer-=dt;if(pipTimer<-6&&!queue.length)nextSay();}
 if(modalTick)modalTick(dt);
 parts=parts.filter(p=>(p.t+=dt)<p.d);parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=6*dt;});
 if(modal)return;
 S.gt+=dt;S.dayT+=dt;
 const tv=tideVal();if(tv<.18&&!S.low){S.low=true;spawnShells(8);const m=MIS[S.mission];if(m&&m.id==='shells')say('Pip','Lavvande! Nu kommer skallerne frem på sandet mod syd.');}if(tv>.6)S.low=false;
 let mx=0,my=0;if(keys['arrowleft']||keys['a'])mx--;if(keys['arrowright']||keys['d'])mx++;if(keys['arrowup']||keys['w'])my--;if(keys['arrowdown']||keys['s'])my++;
 const ti=I(Math.floor(S.px),Math.floor(S.py));const wade=flooded(ti),snow=ter[ti]===T.SNOW&&!S.snowshoes;
 const sp=4*(wade?.45:1)*(snow?.7:1)*(S.mad<10?.7:1)*dt;
 if(mx||my){path=null;pending=null;acting=null;const l=Math.hypot(mx,my);move(mx/l*sp,my/l*sp);if(mx)S.face=mx;S.walkT=(S.walkT||0)+dt;}
 else if(path&&path.length){const n=path[0],tx=n%W+.5,ty=((n/W)|0)+.5,dx=tx-S.px,dy=ty-S.py,d=Math.hypot(dx,dy);
  if(Math.abs(dx)>.01)S.face=Math.sign(dx);S.walkT=(S.walkT||0)+dt;
  if(d<=sp){S.px=tx;S.py=ty;path.shift();}else{S.px+=dx/d*sp;S.py+=dy/d*sp;}
  if(!path.length){path=null;if(pending){const en=pending;pending=null;interact(en);}}}
 if(acting){acting.t+=dt;if(acting.t>=acting.d){const a=acting;acting=null;finishAct(a);}}
 S.mad=Math.max(0,S.mad-dt*.18);
 const night=S.dayT>=DAY;if(night)S.varme=Math.max(0,S.varme-dt*.5);else S.varme=Math.min(100,S.varme+dt*.05);
 if(S.mad<25&&S.mad+dt*.18>=25)say('Pip','Din mave knurrer! Tryk på Spis for at spise noget.');
 const home=()=>tr(shelterBonus().name).toLowerCase();
 if(S.dayT>=DUSK&&S.dayT-dt<DUSK)say('Pip',tr('Solen er ved at gå ned. Gå hjem og sov i')+' '+home()+'.');
 if(night){nightNag+=dt;if(nightNag>45&&S.dayT<DAY+100){nightNag=0;say('Pip',tr('Det er mørkt, og mit batteri er næsten tomt. Lad os sove i')+' '+home()+'.');}
  if(S.dayT>DAY+110){say('Pip','Du faldt i søvn under stjernerne …');sleep();}}
 for(const o of S.objs)if(o.st>0&&S.gt>=o.st&&!occupied(o.x,o.y)){o.st=0;if(o.k==='rock')o.u=2;}
 const f=E('fold');
 goats.forEach(g=>{g.t-=dt;g.w+=dt*4;if(g.t<=0){g.t=2+Math.random()*3;let nx=g.x+(Math.random()*2-1)*1.5,ny=g.y+(Math.random()*2-1)*1.5;
   if(f){nx=clamp(nx,f.x+.3,f.x+f.w-.3);ny=clamp(ny,f.y+.3,f.y+f.h-.3);}
   else if(!walkable(Math.floor(nx),Math.floor(ny))||!isEast(Math.floor(nx),Math.floor(ny))||ny<32){nx=g.x;ny=g.y;}g.tx=nx;g.ty=ny;}
  if(g.tx){g.x+=(g.tx-g.x)*Math.min(1,dt*.8);g.y+=(g.ty-g.y)*Math.min(1,dt*.8);}});
 HOOKS.tick.forEach(h=>h(dt));
 missT+=dt;if(missT>.5){missT=0;checkMission();}
 saveT+=dt;if(saveT>10){saveT=0;save();}
}
function move(dx,dy){const r=.28,bl=(x,y)=>!walkable(Math.floor(x-r),Math.floor(y-r))||!walkable(Math.floor(x+r),Math.floor(y-r))||!walkable(Math.floor(x-r),Math.floor(y+r))||!walkable(Math.floor(x+r),Math.floor(y+r));
 if(!bl(S.px+dx,S.py))S.px+=dx;if(!bl(S.px,S.py+dy))S.py+=dy;}

/* ---------- tegning ---------- */
let tNow=0,cheerUntil=0,cheerWho=null; // v2: the player and the mission's scientist cheer when a task is done
function at(x,y,fn){ctx.save();ctx.translate(x*TS-camX,y*TS-camY);ctx.scale(TS/48,TS/48);fn(ctx);ctx.restore();}
function label(c,txt,x,y,size){c.font=`bold ${size||13}px "Trebuchet MS",sans-serif`;c.textAlign='center';c.lineWidth=3.5;c.strokeStyle='rgba(255,255,255,.95)';c.strokeText(txt,x,y);c.fillStyle='#1f2a2e';c.fillText(txt,x,y);}
function render(){
 tNow=performance.now()/1000;
 let fx,fy;if(demo){fx=36+Math.sin(tNow*.04)*16;fy=34+Math.cos(tNow*.03)*9;}else{fx=S.px;fy=S.py;}
 const mw=W*TS,mh=H*TS;camX=Math.round(mw<vw?(mw-vw)/2:clamp(fx*TS-vw/2,0,mw-vw));camY=Math.round(mh<vh?(mh-vh)/2:clamp(fy*TS-vh/2,0,mh-vh));
 ctx.setTransform(dpr,0,0,dpr,0,0);
 const x0=Math.max(0,Math.floor(camX/TS)),y0=Math.max(0,Math.floor(camY/TS)),x1=Math.min(W-1,Math.ceil((camX+vw)/TS)),y1=Math.min(H-1,Math.ceil((camY+vh)/TS));
 const tv=tideVal();
 if(terrainGL.ready){ // v2: terrain, water and tide drawn on the GPU (src/render/terrain.ts)
  terrainGL.draw({camX,camY,TS,vw,vh,time:tNow,tide:demo?.5+.5*Math.sin(tNow*.2):tv});ctx.clearRect(0,0,vw,vh);
 }else{
 ctx.fillStyle='#1d5c88';ctx.fillRect(0,0,vw,vh);
 for(const ch of chunks){const X=ch.cx*TS-camX,Y=ch.cy*TS-camY,S2=CH*TS;if(X>vw||Y>vh||X+S2<0||Y+S2<0)continue;ctx.drawImage(ch.c,X,Y,S2+.5,S2+.5);}
 // levende vand
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=I(x,y),t=ter[i];const X=x*TS-camX,Y=y*TS-camY;
  if(t===T.TIDAL){const fl=depth[i]>1-tv*1.1;if(fl){const a=clamp((depth[i]-(1-tv*1.1))*4,0,1);ctx.fillStyle=`rgba(58,150,190,${.55+.4*a})`;ctx.beginPath();ctx.roundRect(X-2,Y-2,TS+4,TS+4,TS*.35);ctx.fill();
    if(a<.6){ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(X,Y+TS*.5+Math.sin(tNow*2+x)*3);ctx.quadraticCurveTo(X+TS/2,Y+TS*.3,X+TS,Y+TS*.5+Math.sin(tNow*2+x+1)*3);ctx.stroke();}}}
  else if(t===T.SEA||t===T.LAKE||t===T.RIVER){const h=hash(x,y,3),ph=tNow*(t===T.RIVER?2.4:1)+h*6;
   if(h>.55){const a=(Math.sin(ph)*.5+.5)*.35;ctx.strokeStyle=`rgba(255,255,255,${a})`;ctx.lineWidth=2;const ox=t===T.RIVER?0:((tNow*6+h*40)%TS)-TS/2;const oy=t===T.RIVER?((tNow*18+h*40)%TS):TS*h;
    ctx.beginPath();ctx.moveTo(X+TS*.2+ox,Y+oy);ctx.quadraticCurveTo(X+TS*.4+ox,Y+oy-4,X+TS*.6+ox,Y+oy);ctx.stroke();}}}
 }
 // skyggen af skyer
 clouds.forEach(c=>{c.x+=c.v*frameDt;if(c.x>W+8)c.x=-8;const X=c.x*TS-camX,Y=c.y*TS-camY;ctx.fillStyle='rgba(20,40,60,.07)';ctx.beginPath();ctx.ellipse(X,Y,c.s*TS,c.s*TS*.55,0,0,7);ctx.ellipse(X+c.s*TS*.7,Y+TS*.4,c.s*TS*.6,c.s*TS*.4,0,0,7);ctx.fill();});
 // flade ting
 S.ents.forEach(e=>{const K=KINDS[e.k];if(K.flat&&!e.hidden&&isOpen(e.x,e.y))K.draw(e);});
 // ting og figurer sorteret efter y
 const list=[];
 for(const o of S.objs){if(o.x<x0-1||o.x>x1+1||o.y<y0-1||o.y>y1+3||!isOpen(o.x,o.y))continue;
  if(o.k==='shell'){if(flooded(I(o.x,o.y)))continue;list.push({y:o.y,f:()=>at(o.x,o.y,c=>{drawSprite(c,shellSprite());const p=.5+.5*Math.sin(tNow*4+o.x);c.strokeStyle=`rgba(255,255,255,${.25+.45*p})`;c.lineWidth=2;c.beginPath();c.arc(24,30,14,0,7);c.stroke();})});continue;}
  list.push({y:o.y+.8,f:()=>at(o.x,o.y,c=>{
   if(o.k==='tree'||o.k==='pine'){if(o.st>0)drawSprite(c,stumpSprite());else drawSprite(c,treeSprite(o.v,o.k),Math.sin(tNow*1.3+o.x*.7+o.y*.3)*.035);}
   else if(o.k==='rock'){if(o.st>0){c.fillStyle='#6d7278';c.beginPath();c.arc(18,34,4,0,7);c.arc(30,36,3,0,7);c.fill();}else drawSprite(c,rockSprite(hash(o.x,o.y,2)));}
   else drawSprite(c,bushSprite(o.st===0?1:0));})});}
 S.ents.forEach(e=>{const K=KINDS[e.k];if(!K.flat&&!e.hidden&&K.draw&&isOpen(e.x,e.y))list.push({y:e.y+(e.h||1)-.1,f:()=>K.draw(e)});});
 const mwho=MIS[S.mission]&&!demo?MIS[S.mission].who:null;
 NPCS.forEach(n=>{if(!isOpen(Math.floor(n.x),Math.floor(n.y)))return;list.push({y:n.y,f:()=>at(n.x-.5,n.y-.75,c=>{drawPerson(c,n.c,n.hat,demo||S.px>=n.x?1:-1,0,Math.sin(tNow*2+n.x)*1,undefined,tNow<cheerUntil&&cheerWho===n.id?{k:'cheer',t:tNow}:{k:'idle',t:tNow+n.x*1.7});const ly=SB.STORYBOOK?-18:0;label(c,n.id,24,-8+ly);
  if(mwho===n.id){const b=Math.sin(tNow*4)*3+ly;c.fillStyle='#ffd84a';c.strokeStyle='#1f2a2e';c.lineWidth=2;c.beginPath();c.arc(24,-30+b,10,0,7);c.fill();c.stroke();c.fillStyle='#1f2a2e';c.font='bold 16px sans-serif';c.fillText('!',24,-24+b);}})});});
 goats.forEach(g=>list.push({y:g.y,f:()=>at(g.x-.5,g.y-.7,c=>drawGoat(c,g.w))}));
 HOOKS.tick.forEach(h=>{if(h.draw)h.draw(list);});
 if(!demo){const moving=!!(path&&path.length)||['arrowleft','arrowright','arrowup','arrowdown','w','a','s','d'].some(k=>keys[k]);
  const pose=acting?{k:acting.kind==='chop'?'chop':acting.kind==='mine'?'mine':'pick',p:acting.t/acting.d,t:tNow}:tNow<cheerUntil?{k:'cheer',t:tNow}:moving?{k:'walk',t:tNow}:S.varme<30?{k:'shiver',t:tNow}:{k:'idle',t:tNow};
  list.push({y:S.py,f:()=>at(S.px-.5,S.py-.85,c=>{drawPerson(c,S.color,'#1f2a2e',S.face,moving?(S.walkT||0)*12:0,moving?-Math.abs(Math.sin((S.walkT||0)*12))*1.5:0,undefined,pose);
   if(acting){c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.arc(24,-12,10,-Math.PI/2,-Math.PI/2+acting.t/acting.d*Math.PI*2);c.stroke();}})});
  list.push({y:S.py+.01,f:()=>at(S.px-.5-S.face*.6,S.py-1.7,c=>drawPip(c,S.dayT>DUSK,tNow))});}
 list.sort((a,b)=>a.y-b.y).forEach(e=>e.f());
 // partikler
 parts.forEach(p=>{ctx.globalAlpha=1-p.t/p.d;ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(p.x*TS-camX,p.y*TS-camY,p.r*TS/48,0,7);ctx.fill();});ctx.globalAlpha=1;
 // tåge
 const fs=1.012+Math.sin(tNow*.5)*.01;for(const f of fogChunks){const S2=CH*TS,X=f.cx*TS-camX-S2*(fs-1)/2,Y=f.cy*TS-camY-S2*(fs-1)/2;if(X>vw||Y>vh||X+S2<0||Y+S2<0)continue;ctx.drawImage(f.c,X,Y,S2*fs,S2*fs);} // v2: always a little larger, so no seams between fog pieces
 // fugle og skyer
 birds.forEach(b=>{b.x+=b.v*frameDt;if(b.x>W+4){b.x=-4;b.y=hash(Math.floor(tNow),b.p*10,1)*H;}const X=b.x*TS-camX,Y=b.y*TS-camY+Math.sin(tNow+b.p)*10;if(X<-20||X>vw+20)return;const f=Math.sin(tNow*8+b.p)*5;
  ctx.strokeStyle='#1f2a2e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(X-8,Y-f);ctx.quadraticCurveTo(X-4,Y-4,X,Y);ctx.quadraticCurveTo(X+4,Y-4,X+8,Y-f);ctx.stroke();});
 clouds.forEach(c=>{const X=c.x*TS-camX-TS*2.5,Y=c.y*TS-camY-TS*3.2;if(X<-c.s*TS*2||X>vw+c.s*TS*2)return;ctx.fillStyle='rgba(255,255,255,.14)';ctx.beginPath();ctx.ellipse(X,Y,c.s*TS,c.s*TS*.5,0,0,7);ctx.ellipse(X+c.s*TS*.7,Y+TS*.3,c.s*TS*.6,c.s*TS*.35,0,0,7);ctx.fill();});
 // byggeforhåndsvisning
 if(build&&build.rect){const r=build.rect,B=BUILDS[build.type];for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++){const ok=buildable(x,y,B.snow);ctx.fillStyle=ok?'rgba(90,200,120,.5)':'rgba(229,83,61,.6)';ctx.fillRect(x*TS-camX+1,y*TS-camY+1,TS-2,TS-2);
   if(S.grade===2&&B.size){ctx.fillStyle='#fff';ctx.font=`bold ${TS*.4}px sans-serif`;ctx.textAlign='center';ctx.fillText((y-r.y)*r.w+(x-r.x)+1,x*TS-camX+TS/2,y*TS-camY+TS*.62);}}
  ctx.strokeStyle=B.edge||'#fff';ctx.lineWidth=4;ctx.strokeRect(r.x*TS-camX,r.y*TS-camY,r.w*TS,r.h*TS);
  if(S.grade>=3&&B.size){ctx.font='bold 17px sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#1f2a2e';ctx.fillStyle='#fff';
   ctx.strokeText(r.w,(r.x+r.w/2)*TS-camX,r.y*TS-camY-8);ctx.fillText(r.w,(r.x+r.w/2)*TS-camX,r.y*TS-camY-8);ctx.strokeText(r.h,r.x*TS-camX-14,(r.y+r.h/2)*TS-camY+6);ctx.fillText(r.h,r.x*TS-camX-14,(r.y+r.h/2)*TS-camY+6);}}
 else if(build&&hover){ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=2;ctx.strokeRect(hover.x*TS-camX,hover.y*TS-camY,TS,TS);}
 floaters=floaters.filter(f=>(f.t+=frameDt)<1.6);floaters.forEach(f=>{ctx.globalAlpha=1-f.t/1.6;ctx.font='bold 19px "Trebuchet MS",sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#1f2a2e';ctx.fillStyle='#fff';
  const x=f.x*TS-camX,y=f.y*TS-camY-f.t*40;ctx.strokeText(f.txt,x,y);ctx.fillText(f.txt,x,y);ctx.globalAlpha=1;});
 HOOKS.overlay.forEach(f=>f(ctx,vw,vh)); // v2: weather such as the storm (src/content/islandlife.ts)
 // dagens farver og nattens lys
 const d=S.dayT;
 if(d<50){ctx.fillStyle=`rgba(255,190,120,${.12*(1-d/50)})`;ctx.fillRect(0,0,vw,vh);}
 if(d>DUSK-50&&d<DAY){ctx.fillStyle=`rgba(255,120,60,${.14*Math.min(1,(d-DUSK+50)/50)})`;ctx.fillRect(0,0,vw,vh);}
 const dk=d<DUSK?0:d<DAY?(d-DUSK)/(DAY-DUSK)*.6:.66;
 if(dk>0){const ls=.5;lctx.setTransform(ls,0,0,ls,0,0);lctx.globalCompositeOperation='source-over';lctx.clearRect(0,0,vw,vh);lctx.fillStyle=`rgba(10,18,50,${dk})`;lctx.fillRect(0,0,vw,vh);
  lctx.globalCompositeOperation='destination-out';const hole=(x,y,r)=>{const X=x*TS-camX,Y=y*TS-camY,R=r*TS;const g=lctx.createRadialGradient(X,Y,R*.2,X,Y,R);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');lctx.fillStyle=g;lctx.beginPath();lctx.arc(X,Y,R,0,7);lctx.fill();};
  if(!demo)hole(S.px,S.py-.6,3.4);S.ents.forEach(e=>{const L=KINDS[e.k].light;if(L){const r=L(e);if(r)hole(e.x+(e.w||1)/2,e.y+(e.h||1)/2,r);}});
  ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(lightCv,0,0,cv.width,cv.height);ctx.setTransform(dpr,0,0,dpr,0,0);
  if(d>DUSK+20){for(let i=0;i<14;i++){const X=hash(i,1,77)*vw,Y=hash(i,2,77)*vh*.4;ctx.fillStyle=`rgba(255,255,230,${.3+.3*Math.sin(tNow*2+i)})`;ctx.fillRect(X,Y,2,2);}}}
 // vignet
 const vg=ctx.createRadialGradient(vw/2,vh/2,Math.min(vw,vh)*.45,vw/2,vh/2,Math.max(vw,vh)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,20,30,.28)');ctx.fillStyle=vg;ctx.fillRect(0,0,vw,vh);
 if(modalDraw){SB.setPersonScale(1);modalDraw();SB.setPersonScale(1.3);}
 if(SB.STORYBOOK)SB.paperPass(); // v2: paper grain on puzzle canvases
}

/* ---------- HUD ---------- */
function compassSvg(){return`<svg viewBox="0 0 64 64" width="64" height="64"><circle cx="32" cy="32" r="29" fill="#fbf6ea" stroke="#1f2a2e" stroke-width="2"/><path d="M32 8l6 24h-12z" fill="#e5533d"/><path d="M32 56l6-24h-12z" fill="#8a8f96"/>
 <g font-size="11" font-weight="700" text-anchor="middle" fill="#1f2a2e"><text x="32" y="8" dy="3" fill="#e5533d">N</text><text x="32" y="62">S</text><text x="58" y="36">${S&&S.lang==='en'?'E':'Ø'}</text><text x="6" y="36">${S&&S.lang==='en'?'W':'V'}</text></g></svg>`;}
let lastMis='',lastInv='';
function hud(){
 $('#mMad').style.width=S.mad+'%';$('#mVar').style.width=S.varme+'%';
 const night=S.dayT>=DAY,dusk=S.dayT>=DUSK;$('#clock').textContent=`${tr('Dag')} ${S.day} · ${tr(night?'nat':dusk?'aften':S.dayT<60?'morgen':'dag')}`;
 const tv=tideVal();$('#tide').textContent=tr(tv<.3?'Lavvande':tv>.7?'Højvande':tideRising()?'Vandet stiger':'Vandet falder');
 const m=MIS[S.mission];const ms=m?`${m.who}|${m.goal()}|${m.prog()}|${S.lang}`:'done'+S.lang;
 if(ms!==lastMis){lastMis=ms;if(m){$('#mWho').textContent=`${tr('Kapitel')} ${m.ch} · ${tr('Opgave')} ${MIS.filter(x=>x.ch===m.ch).indexOf(m)+1} ${tr('af')} ${MIS.filter(x=>x.ch===m.ch).length} · ${m.who}`;$('#mGoal').textContent=tr(m.goal());$('#mProg').textContent=tr(m.prog());}
  else{$('#mWho').textContent=tr('Hele Lysø er klaret');$('#mGoal').textContent=tr('Udforsk øen og byg videre');$('#mProg').textContent=`${S.stars.length} ${tr('opdagelsesstjerner')}`;}}
 const iv=JSON.stringify(S.inv)+S.lang;if(iv!==lastInv){lastInv=iv;$('#bl').innerHTML=INV.filter(([k])=>S.inv[k]>0||BASEINV.includes(k)).map(([k,n])=>`<div class="panel chip" title="${tr(n)}">${IC[k]} ${S.inv[k]||0}</div>`).join('');}
}
function showHud(on){['#tl','#mission','#tr','#bl','#br'].forEach(s=>$(s).hidden=!on);}
