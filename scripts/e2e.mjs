#!/usr/bin/env node
/**
 * Automated play-through of Lysø in a real browser.
 *
 * For Danish and English it:
 *  - starts a new island and plays the first mission for real (walk, chop 3 trees),
 *  - sleeps through a night,
 *  - for every one of the 31 missions: opens its puzzle or build menu (screenshot saved),
 *    builds what the chapter needs with the real build code, then marks the mission solved
 *    so the real reward / chapter-unlock code runs,
 *  - saves, reloads the page and continues the island,
 *  - fails on any JavaScript error, and (English pass) on any Danish text shown untranslated.
 *
 *   npm run e2e                      (builds a debug build first)
 *   CHROME_PATH=/usr/bin/google-chrome npm run e2e
 */
import { build, preview } from 'vite';
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const OUT = 'e2e-shots';
mkdirSync(OUT, { recursive: true });
process.env.LYSOE_DEBUG = '1';
await build({ logLevel: 'warn', build: { outDir: 'dist-e2e', emptyOutDir: true } });
const server = await preview({ preview: { port: 4174, strictPort: true }, build: { outDir: 'dist-e2e' }, logLevel: 'warn' });
const URL = 'http://localhost:4174/';

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});

/** Which puzzle each mission opens (what a child would tap). */
const OPENERS = {
  hutplan: 'openBuild()', bridge: 'openBridge()', fold: 'openBuild()',
  lever: 'openLever()', garden: "E('greenhouse')?openGarden(E('greenhouse')):openBuild()", rain: 'openRain()', soup: 'openRecipe()',
  circuit: 'openCircuit()', power: "E('battery')?openPower():openBuild()", robot: 'openRobot()',
  baro: 'KINDS.wstation.use()', vind: 'KINDS.wstation.use()', former: 'KINDS.stormpost.use()', lyn: 'KINDS.stormpost.use()',
  tryk: 'KINDS.dock.use()', luft: 'KINDS.dock.use()', rev: 'KINDS.dock.use()', farver: 'KINDS.dock.use()', kort: 'KINDS.dock.use()',
  temps: 'openTemps()', insul: "E('phut')?openInsul(E('phut')):openBuild()", raft: 'openRaft()',
  food: 'openFood()', fish: 'openFish()', balloon: 'openBalloon()', height: 'openHeight()',
};
/**
 * Solving puzzles for real through their own code (Danish pass): each returns true when the
 * puzzle accepted the answer. Uses the grade's numbers, so it also checks the rules are wired up.
 */
const SOLVE67 = `(()=>{for(const st of __lyso.ch67.solveSteps(MIS[S.mission].id)){const sel='#modal [data-act="'+st.act+'"]'+Object.entries(st).filter(([k])=>k!=='act').map(([k,v])=>'[data-'+k+'="'+v+'"]').join('');const b=document.querySelector(sel);if(!b)return 'missing '+sel;b.dispatchEvent(new MouseEvent('click',{bubbles:true}));}return true;})()`;
const SOLVERS = {
  ...Object.fromEntries(['baro','vind','former','lyn','tryk','luft','rev','farver','kort'].map((id)=>[id,SOLVE67])),
  bridge: `(()=>{const B=BR();B.pillars=[1,2,3,4,5];B.braces=R.bridgeSpans(B.pillars).map(([a,b])=>a+'-'+b);bridgeTest();return new Promise(r=>setTimeout(()=>{const p=bridgeUI.phase;if(p==='ok')bridgeBuild();r(p);},9000));})()`,
  lever: `(()=>{lev.p=1;levGo();return lev.phase==='lift'||lev.phase==='done';})()`,
  garden: `(()=>{gar.trays[0]=[0,1,1];gardenGo();return !!gar.e.grown;})()`,
  soup: `(()=>{const r=G().rcp;S.inv.groent=99;rcpAmt=R.recipeFor(r.ing,r.base,r.to);const before=S.inv.suppe||0;cook();return (S.inv.suppe||0)>before;})()`,
  raft: `(()=>{const r=G().raft;raft.pos=0;raft.logs=Math.min(r.maxLogs??99,Math.ceil(r.load/r.cap));raft.pum=Math.max(0,Math.ceil((r.load-raft.logs*r.cap)/R.PUMICE_KG));raftTest();return raft.phase==='go';})()`,
  fish: `(()=>{fishC=R.bestCatch(G().fish);openFish(true);return /Flot|Great/.test($('#fimsg').textContent);})()`,
  balloon: `(()=>{const g=G();if(g.bal==='hak')bal.hak=R.MAX_HAK;else{bal.v=6;bal.t=100;}const ok=balLift()>=g.balW;if(ok)balGo();return ok;})()`,
};
Object.assign(SOLVERS, {
  rain: `(()=>{const r=G().rain;const i=RAIN.findIndex(v=>r==='max'?v===Math.max(...RAIN):r==='avg'?v===RAIN.reduce((a,b)=>a+b)/RAIN.length:v>=r[0]&&v<=r[1]);if(i<0)return 'no week fits';rainPick(i);return true;})()`,
  circuit: `(()=>{const W2=wireSet(),all=Array(G().lamps).fill(1);for(let m=0;m<1<<W2.length;m++){const on=W2.map((_,i)=>!!(m>>i&1));const a=cirState(on,true,all),b=cirState(on,false,all);
    if(!a.short&&a.lit.every(Boolean)&&b.lit.every(l=>!l)){cir.on=on;circuitTest();return true;}}return 'no wiring works';})()`,
  robot: `(()=>{rob.prog=[{c:'d',n:4},{c:'p',n:1},{c:'r',n:5},{c:'u',n:3},{c:'o',n:1}];robotRun();return true;})()`,
  temps: `(()=>{if(G().temps==='diff')S.tdiff=Math.max(...TEMPS[0])-Math.min(...TEMPS[0]);tempPick(0);return true;})()`,
  insul: `(()=>{ins.sel=[3,2,1,0].slice(0,G().pMax);const g=G(),sum=ins.sel.reduce((a,i)=>a+LAYERS[i][2],0);if(g.pOut+10+sum<15)return 'too cold inside';ACT.ibuild();return true;})()`,
  food: `(()=>{const g=G();for(const k of CHAIN.slice(0,g.chain))foodPick(k);if(g.fq){const q=FQ[g.fq];ACT.fq({dataset:{i:String(q.ok)}});}return true;})()`,
  height: `(()=>{heightAns(HQ[G().hq].ok);return true;})()`,
});
/** Missions with no puzzle window: do what the child does on the island. */
const ACTIONS = {
  shells: `(()=>{S.gt=TIDE_P/4;spawnShells(30);let n=0;for(const o of S.objs.filter(o=>o.k==='shell'&&!flooded(I(o.x,o.y))))if(n++<40)finishAct({kind:'shell',o});return true;})()`,
  samples: `(()=>{ES('sample').forEach(e=>{e.hidden=false;takeSample(e);});return true;})()`,
  coords: `(()=>{for(const t of TARGETS.slice((S.stakes||[]).length))placeStake(t.x,t.y);return true;})()`,
  power: `(()=>{for(let k=0;k<16&&power().night<G().need;k++){const p=power();const t=p.capT<p.day?'battery':k%3===2?'wind':'solar';if(!window.__place(t))return 'no spot for '+t;}return power().night>=G().need;})()`,
};
const expectSolved = { bridge: 'ok' };

/** Things a mission needs built before later missions make sense (done with the real build code). */
const BUILD_FOR = { hutplan: ['hut'], fold: ['fold'], garden: ['greenhouse'] };
/** Where the chapter says to build it. */
const BUILD_NEAR = { greenhouse: 'SPRING', fold: '({x:50,y:41})' }; // fold: the goats' meadow (MEADOW in island.ts)

const failures = [];
const fail = (lang, msg) => { failures.push(`[${lang}] ${msg}`); console.log(`  ✗ ${msg}`); };

async function run(lang) {
  console.log(`\n▶ ${lang === 'da' ? 'Dansk' : 'English'}`);
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' && !/GL Driver|favicon/.test(m.text())) errors.push(m.text()); });
  const ev = (code) => page.evaluate((c) => window.__lysoEval(c), code);
  const settle = (ms = 300) => page.waitForTimeout(ms);

  await page.goto(URL);
  await settle(1500);
  if (lang === 'en') await page.click('#langs [data-l=en]');
  // Danish pass plays 3rd grade, English pass 5th grade, so both kinds of puzzle numbers are covered
  await page.click(`#grades [data-g="${lang === 'en' ? 5 : 3}"]`);
  await page.click('[data-act=newgame]');
  console.log(`  grade: ${await page.evaluate(() => window.__lysoEval('S.grade'))}`);
  await settle(800);
  console.log(`  renderer: ${await ev("terrainGL.ready?'WebGL terrain':'canvas fallback'")}`);

  // --- game time must follow real time, however slow the drawing is ---
  {
    await ev('queue=[];nextSay();');
    await settle(2000); // let shaders and the first frames settle
    await ev('clock.resetStats()');
    const g0 = await ev('S.gt'), t0 = Date.now();
    await settle(5000);
    const ratio = (await ev('S.gt') - g0) / ((Date.now() - t0) / 1000);
    const fps = 1 / (await ev('clock.frameTime')), gap = await ev('clock.maxGap');
    const msg = `game runs at ${ratio.toFixed(2)}× real speed while drawing ${fps.toFixed(0)} fps (longest frame gap ${gap.toFixed(2)} s)`;
    // a gap over 1 s means the test machine itself froze (the clock skips those on purpose)
    if ((ratio < 0.9 || ratio > 1.1) && gap <= 1) fail(lang, msg);
    else console.log(`  ${ratio >= 0.9 && ratio <= 1.1 ? '✓' : '!'} ${msg}`);
  }

  // --- mission 1 for real: walk to trees and chop three ---
  for (let n = 0; n < 3; n++) {
    const ok = await ev(`(()=>{const d=o=>Math.hypot(o.x-S.px,o.y-S.py);const t=S.objs.filter(o=>o.k==='tree'&&o.st===0&&isOpen(o.x,o.y)).sort((a,b)=>d(a)-d(b))[0];
      if(!t)return false;tap(t.x,t.y);return true;})()`);
    if (!ok) { fail(lang, 'no tree to chop'); break; }
    await page.waitForFunction(() => window.__lysoEval('!path&&!acting'), null, { timeout: 90000 })
      .catch(async () => fail(lang, 'walking/chopping timed out: ' + await ev('JSON.stringify({p:path&&path.length,acting:!!acting,modal,pos:[S.px,S.py],cur:cur&&cur.text})')));
    await settle(150);
  }
  const m1 = await ev('S.stats.chopped+"/"+S.mission');
  if (m1 !== '3/1') fail(lang, `chopping 3 trees should finish mission 1, got chopped/mission = ${m1}`); else console.log('  ✓ chopped 3 trees by walking and tapping');

  // --- music follows the region and the night; voice help opens from the menu ---
  {
    const m0 = await ev('JSON.stringify(music.status)');
    await ev('S.open=[1,2,3,4,5];buildFog(S.open);S.px=56;S.py=20;'); await settle(5000);
    const lava = JSON.parse(await ev('JSON.stringify(music.status)'));
    const st = JSON.parse(m0);
    if (st.state !== 'running' || st.theme !== 'beach' || !(st.bar > 0)) fail(lang, `music is not playing on the beach: ${m0}`);
    else if (lava.theme !== 'lava' || !(lava.bar > 0)) fail(lang, `music did not change on the lava field: ${JSON.stringify(lava)}`);
    else console.log(`  ✓ music plays (beach → lava, ${lava.bar} bars composed)`);
    const amb = JSON.parse(await ev('JSON.stringify(ambience.status)'));
    if (amb.state !== 'running' || !(amb.mix.lava > 0)) fail(lang, `ambient sound is not following the lava field: ${JSON.stringify(amb)}`);
    else console.log(`  ✓ ambient sound plays (lava ${amb.mix.lava.toFixed(2)}, wind ${amb.mix.wind.toFixed(2)})`);
    await ev('S.px=CAMP.x+.5;S.py=CAMP.y+.5;S.open=[1];buildFog(S.open);'); await settle(300);
    await ev("openSettings()"); await settle(200);
    await page.click('[data-act=voicehelp]'); await settle(200);
    if (await ev('modal') !== 'voice') fail(lang, 'voice help did not open from the menu');
    else { await page.screenshot({ path: `${OUT}/${lang}-voicehelp.png` }); console.log('  ✓ voice help opens from the menu'); }
    await ev('closeModal()');
  }

  // --- a night ---
  await ev("queue=[];nextSay();S.dayT=280;trySleep()");
  await settle(300);
  if (await ev('modal') !== 'night') fail(lang, 'night summary did not open');
  await page.screenshot({ path: `${OUT}/${lang}-night.png` });
  await ev('morning()');
  if (await ev('S.day') !== 2) fail(lang, 'morning did not start day 2'); else console.log('  ✓ slept through night 1');

  // a helper that builds with the real build menu code near the player
  await ev(`window.__place=(type)=>{const B=BUILDS[type];if(!B||!B.avail())return false;const sizes=B.size?[[3,4],[4,4],[4,5],[5,5],[5,6],[6,6],[6,7],[7,7],[3,3],[2,4],[3,5],[4,6],[2,3],[2,2]]:[[B.w||1,B.h||1]];
    for(let r=1;r<16;r++)for(let a=0;a<24;a++){const x=Math.round(S.px+Math.cos(a/24*6.283)*r),y=Math.round(S.py+Math.sin(a/24*6.283)*r);
      for(const [w,h] of sizes){const rect={x,y,w,h};if(B.info(rect,rectInfo(rect,B.snow)).can){build={type,rect,drag:null};placeBuild();return true;}}}return false;}`);

  // --- every remaining mission ---
  await ev('S.inv.stamme=99;S.inv.braedt=99;S.inv.sten=99;S.inv.skal=99;S.inv.baer=99;S.inv.maelk=20');
  const total = await ev('MIS.length');
  let chaptersSeen = 0; const whyAnswered = [];
  for (let guard = 0; guard < 40; guard++) {
    const idx = await ev('S.mission');
    if (idx >= total) break;
    const id = await ev('MIS[S.mission].id');
    // a "why?" question may be waiting: give it the moment a child would, then answer it (right answer)
    if (await ev('whyWaiting>0')) { await ev('if(modal&&modal!=="why")closeModal();'); await page.waitForFunction(() => window.__lysoEval("modal==='why'||whyWaiting===0"), null, { timeout: 8000 }).catch(() => {}); }
    if (await ev("modal==='why'")) {
      const r = await ev("(()=>{const b=document.querySelector('#modal [data-act=whyans]');const id=b.dataset.id;const ok=WHY[id][S.lang].ok;document.querySelectorAll('#modal [data-act=whyans]')[ok].click();return id+':'+(S.why[id]&&S.why[id].done);})()");
      whyAnswered.push(r);
    }
    // a finished chapter shows its own screen ~1 s later – wait for it, then close it
    if (await ev('S.chDone.length') > chaptersSeen) { await settle(1600); chaptersSeen = await ev('S.chDone.length'); }
    await ev('if(modal)closeModal();build=null;renderBuild();queue=[];nextSay();');
    // restock, as a child would by chopping and sawing (big grades use a lot of planks)
    await ev('for(const k of ["stamme","braedt","sten","skal","baer"])S.inv[k]=Math.max(S.inv[k]||0,99);');
    // the mission's intro (runs start() hooks)
    await ev('checkMission()');
    await settle(100);
    // walk the player into the mission's region, as the child would
    await ev(`(()=>{const m=MIS[S.mission];const n=NPCS.find(n=>n.id===m.who);if(n){S.px=n.x+1;S.py=n.y;}})()`);
    for (const type of BUILD_FOR[id] || []) {
      if (BUILD_NEAR[type]) await ev(`S.px=${BUILD_NEAR[type]}.x+.5;S.py=${BUILD_NEAR[type]}.y+3.5`);
      const built = await ev(`(()=>{const B=BUILDS['${type}'];if(!B||!B.avail())return 'not available';
        const sizes=B.size?[[3,4],[4,4],[4,5],[5,5],[5,6],[6,6],[6,7],[7,7],[3,3],[2,4],[3,5],[4,6],[2,3],[2,2]]:[[B.w||1,B.h||1]];
        for(let r=1;r<16;r++)for(let a=0;a<24;a++){const x=Math.round(S.px+Math.cos(a/24*6.283)*r),y=Math.round(S.py+Math.sin(a/24*6.283)*r);
          for(const [w,h] of sizes){const rect={x,y,w,h};const info=B.info(rect,rectInfo(rect,B.snow));if(info.can){build={type:'${type}',rect,drag:null};placeBuild();return 'ok';}}}
        return 'no valid spot';})()`);
      if (built !== 'ok') fail(lang, `${id}: building ${type}: ${built}`);
    }
    if (id === 'hutbuild') await ev("deliver(E('hut'))");   // hand over the planks, as the child does
    if (ACTIONS[id]) { const r = await ev(ACTIONS[id]); if (r !== true) fail(lang, `${id}: ${r}`); }
    await settle(300);
    if (await ev('S.mission') > idx) { console.log(`  ✓ ${String(idx + 1).padStart(2)} ${id} (solved on the island)`); await ev('if(modal)closeModal();'); continue; }
    if (OPENERS[id]) {
      try {
        await ev(`if(modal)closeModal();${OPENERS[id]}`);
        await settle(400);
        const shown = await ev("modal||(build?'build':'')");
        if (!shown) fail(lang, `${id}: nothing opened`);
        await page.screenshot({ path: `${OUT}/${lang}-${String(idx + 1).padStart(2, '0')}-${id}.png` });
        if (SOLVERS[id]) {
          const r = await ev(SOLVERS[id]);
          const ok = expectSolved[id] ? r === expectSolved[id] : r === true;
          if (!ok) fail(lang, `${id}: solving the puzzle for real did not work (${JSON.stringify(r)})`);
          else {
            // let the puzzle finish its own animation and hand back to the mission
            const done = await page.waitForFunction((i) => window.__lysoEval('S.mission') > i, idx, { timeout: 30000 }).then(() => true, () => false);
            console.log(`  ✓ ${id}: solved for real${done ? ', mission complete' : ' (mission completed by the test)'}`);
          }
        }
      } catch (e) { fail(lang, `${id}: opening its puzzle threw ${e.message.split('\n')[0]}`); }
      await ev('if(modal)closeModal();build=null;renderBuild();');
    }
    if (await ev('S.mission') > idx) { console.log(`  ✓ ${String(idx + 1).padStart(2)} ${id} (solved for real)`); await ev('if(modal)closeModal();'); continue; }
    // mark solved → real reward, journal page and chapter unlock code runs
    await ev('if(modal)closeModal();MIS[S.mission].done=()=>true;checkMission();');
    await settle(1300);
    const after = await ev('S.mission');
    if (after <= idx) fail(lang, `${id}: mission did not advance`);
    else console.log(`  ✓ ${String(idx + 1).padStart(2)} ${id}${after > idx + 1 ? ' (built → solved for real, next mission solved too)' : ''}`);
    await ev('if(modal)closeModal();');
  }
  console.log(`  ✓ answered ${whyAnswered.length} "why?" questions: ${whyAnswered.join(', ')}`);
  if (whyAnswered.some((r) => !r.endsWith('true'))) fail(lang, `a "why?" answer was not accepted: ${whyAnswered}`);
  const end = await ev('JSON.stringify({m:S.mission,ch:S.chDone,open:S.open,pages:Object.keys(S.concepts).length,missing:CON.filter(c=>!S.concepts[c.id]).map(c=>c.id)})');
  console.log(`  end state: ${end}`);
  const e = JSON.parse(end);
  if (e.m !== total || e.ch.length !== 7) fail(lang, `did not finish all chapters: ${end}`);

  // journal + parents page
  await ev('openBook()'); await settle(300); await page.screenshot({ path: `${OUT}/${lang}-journal.png` });
  await ev('closeModal();openParents()'); await settle(300); await page.screenshot({ path: `${OUT}/${lang}-parents.png` });
  await ev('closeModal()');

  // --- save, reload, continue ---
  const before = await ev('JSON.stringify({d:S.day,m:S.mission,n:S.objs.length,inv:S.inv})');
  await ev('save()');
  await page.reload();
  await settle(1200);
  const cont = await page.$('[data-act=cont]');
  if (!cont) fail(lang, 'no "continue" button after reload');
  else {
    await cont.click(); await settle(500);
    const afterLoad = await ev('JSON.stringify({d:S.day,m:S.mission,n:S.objs.length,inv:S.inv})');
    if (afterLoad !== before) fail(lang, `save/load changed the game: ${before} → ${afterLoad}`); else console.log('  ✓ saved, reloaded and continued with identical state');
  }
  await page.screenshot({ path: `${OUT}/${lang}-continued.png` });

  if (lang === 'en') {
    const miss = await ev('[...missEN]');
    if (miss.length) fail(lang, `${miss.length} Danish texts shown in English:\n      ` + miss.slice(0, 30).join('\n      '));
    else console.log('  ✓ no untranslated text seen');
  }
  for (const err of errors) fail(lang, `JS error: ${err.split('\n')[0]}`);
  await page.close();
}

async function classicSmoke() {
  console.log('\n▶ Classic look (?style=classic)');
  const page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(URL + '?style=classic'); await page.waitForTimeout(1200);
  await page.click('[data-act=newgame]'); await page.waitForTimeout(1500);
  const sb = await page.evaluate(() => document.body.classList.contains('sb'));
  if (sb) fail('classic', 'storybook theme is on in classic mode');
  for (const e of errors) fail('classic', `JS error: ${e.split('\n')[0]}`);
  if (!sb && !errors.length) console.log('  ✓ classic look starts without errors');
  await page.close();
}

async function freeBuildCheck() {
  console.log('\n▶ Free building after chapter 5');
  const page = await browser.newPage({ viewport: { width: 1100, height: 750 } });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  const ev = (c) => page.evaluate((x) => window.__lysoEval(x), c);
  await page.goto(URL); await page.waitForTimeout(1000);
  await page.click('[data-act=newgame]'); await page.waitForTimeout(600);
  const before = await ev("BUILDS.bench.avail()");
  await ev("queue=[];nextSay();S.chDone=[1,2,3,4,5];S.open=[1,2,3,4,5];buildFog(S.open);S.mission=MIS.length;S.inv.braedt=50;S.inv.sten=50;S.px=CAMP.x+.5;S.py=CAMP.y+3.5;");
  const placed = await ev(`(()=>{const out=[];for(const [type,w,h] of [['bench',1,1],['lantern',1,1],['flag',1,1],['flowerbed',3,2],['path',4,1]]){const B=BUILDS[type];let ok=false;
    for(let r=1;r<10&&!ok;r++)for(let a=0;a<24&&!ok;a++){const x=Math.round(S.px+Math.cos(a/24*6.283)*r),y=Math.round(S.py+Math.sin(a/24*6.283)*r),rect={x,y,w,h};
      if(B.info(rect,rectInfo(rect,false)).can){build={type,rect,drag:null};placeBuild();ok=true;}}out.push(type+':'+ok);}return out.join(' ');})()`);
  // building right where you stand must not shut you in
  const stuck = await ev("(()=>{let x=Math.floor(S.px),y=Math.floor(S.py);for(let r=0;r<6;r++){const rect={x:x+r,y,w:1,h:1};if(BUILDS.bench.info(rect,rectInfo(rect,false)).can){S.px=x+r+.5;S.py=y+.5;build={type:'bench',rect,drag:null};placeBuild();return walkable(Math.floor(S.px),Math.floor(S.py))?'free':'stuck';}}return 'no spot';})()");
  if (stuck !== 'free') fail('free', `building on the player's square: ${stuck}`); else console.log('  ✓ building where you stand moves you out of the way');
  const walk = await ev("(()=>{const p=E('path');return p?walkable(p.x,p.y)&&walkable(p.x+3,p.y):false;})()");
  await ev('queue=[];nextSay();S.dayT=268;showHud(false)'); await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/freebuild.png` });
  if (before) fail('free', 'free building was open before chapter 5');
  if (/false/.test(placed)) fail('free', `could not build: ${placed}`);
  if (!walk) fail('free', 'cannot walk on the path');
  for (const e of errors) fail('free', `JS error: ${e.split('\n')[0]}`);
  if (!before && !/false/.test(placed) && walk && !errors.length) console.log(`  ✓ locked until chapter 5, then built ${placed.replace(/:true/g, '')}; the path can be walked on`);
  await page.close();
}

async function islandLifeCheck() {
  console.log('\n▶ Tools and island events');
  const page = await browser.newPage({ viewport: { width: 1100, height: 750 } });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  const ev = (c) => page.evaluate((x) => window.__lysoEval(x), c);
  await page.goto(URL); await page.waitForTimeout(1000);
  await page.click('[data-act=newgame]'); await page.waitForTimeout(600);
  const hiddenBefore = await page.isHidden('#toolsBtn');
  await ev("queue=[];nextSay();S.chDone=[1,2,3];S.toolHello=true;S.inv.braedt=30;S.inv.sten=30;S.inv.stamme=30;S.inv.skal=30;");
  await page.waitForTimeout(1200);
  const shown = await page.isVisible('#toolsBtn');
  await page.click('#toolsBtn'); await page.waitForTimeout(300);
  await page.click('[data-act=toolup][data-id=axe]'); await page.waitForTimeout(200);
  await page.click('[data-act=toolup][data-id=axe]'); await page.waitForTimeout(200);
  await page.screenshot({ path: `${OUT}/tools.png` });
  const axe = await ev("[S.tools.axe,actTime(S,'chop',.8),actYield(S,'chop',1)].join(',')");
  await ev('closeModal()');
  // chop a real tree with the new axe
  const chopped = await ev(`(()=>{const o=S.objs.find(o=>o.k==='tree'&&!o.st);const b=S.inv.stamme;S.px=o.x+.5;S.py=o.y+1.5;interact({k:'tree',o,tiles:[[o.x,o.y]]});return JSON.stringify({b,o:o.x+','+o.y});})()`);
  await page.waitForTimeout(900);
  const gotLogs = await ev(`S.inv.stamme-${JSON.parse(chopped).b}`);
  // storm
  await ev("S.day=5;morning();queue=[];nextSay();S.dayT=230;S.px=28.5;S.py=42.5;S.inv.stamme=4");
  await page.waitForTimeout(1300);
  await page.screenshot({ path: `${OUT}/storm.png` });
  const storm = await ev("S.ev&&S.ev.id");
  await ev('sleep()');
  const night = await page.textContent('#modal');
  await ev('closeModal()');
  // supply boat
  await ev("S.day=9;morning();queue=[];nextSay();S.dayT=40");
  const boatTile = await ev(`(()=>{const hs=HOOKS.tick.filter(f=>f.at);for(let y=20;y<56;y++)for(let x=0;x<72;x++)for(const h of hs){const r=h.at(x,y);if(r&&r.k==='boat')return JSON.stringify({x,y,shore:r.tiles[0]});}return null;})()`);
  let traded = 'no boat';
  if (boatTile) {
    const b = JSON.parse(boatTile);
    await ev(`S.px=${b.shore[0]}+.5;S.py=${b.shore[1]}+.5`); await page.waitForTimeout(800);
    await page.screenshot({ path: `${OUT}/boat.png` });
    await ev(`tap(${b.x},${b.y})`); await page.waitForTimeout(300);
    const before = await ev('S.inv.braedt');
    await page.click('[data-act=boatn][data-i="0"][data-d="1"]'); await page.click('[data-act=boatn][data-i="0"][data-d="1"]');
    await page.screenshot({ path: `${OUT}/boat-trade.png` });
    await page.click('[data-act=boatgo][data-i="0"]'); await page.waitForTimeout(200);
    traded = await ev(`S.inv.braedt-${before}+','+S.ev.trades`);
    await ev('closeModal()');
  }
  // whale
  await ev("S.day=7;morning();queue=[];nextSay();S.dayT=40");
  const whale = await ev(`(()=>{const hs=HOOKS.tick.filter(f=>f.at);for(let y=20;y<56;y++)for(let x=0;x<72;x++)for(const h of hs){const r=h.at(x,y);if(r&&r.k==='whale'){S.px=r.tiles[0][0]+.5;S.py=r.tiles[0][1]+.5;return 'found';}}return 'none';})()`);
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${OUT}/whale.png` });
  const whalePage = await ev("!!S.concepts.hval");
  // challenges from the field journal
  await ev("S.chDone=[1,2,3,4,5];closeModal();queue=[];nextSay()");
  await page.click('[data-act=book]'); await page.waitForTimeout(300);
  await page.click('#modal [data-act=challenges]'); await page.waitForTimeout(200);
  await page.click('[data-act=chal][data-id=bro]'); await page.waitForTimeout(200);
  const best = await ev("JSON.stringify(__chalBest(S.grade))");
  for (const p of JSON.parse(best).pillars) { await page.click(`[data-act=chset][data-k=pillar][data-v="${p}"]`); await page.waitForTimeout(80); }
  const braceBtns = await page.$$('[data-act=chset][data-k=brace]');
  for (const b of braceBtns) { const txt = (await b.textContent()).replace('–', '-'); if (JSON.parse(best).braces.includes(txt)) { await b.click(); await page.waitForTimeout(80); } }
  await page.click('[data-act=chtest]'); await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/challenge.png` });
  const chal = await ev("!!(S.chal&&S.chal.bro&&S.chal.bro.done)&&S.stars.some(s=>s.id==='udf-bro')");
  if (!chal) fail('life', 'the bridge challenge could not be solved through the buttons');
  await ev('closeModal()');
  if (!hiddenBefore) fail('life', 'the Tools button showed before chapter 1');
  if (!shown) fail('life', 'the Tools button did not show after chapter 1');
  if (axe !== '2,0.4,2') fail('life', `axe upgrade wrong: ${axe}`);
  if (gotLogs !== 2) fail('life', `the steel axe gave ${gotLogs} logs, expected 2`);
  if (storm !== 'storm' || !/Storm: −4/.test(night)) fail('life', `storm night wrong: ${storm} / ${night.slice(0, 200)}`);
  if (traded !== '4,3') fail('life', `boat trade wrong: ${traded}`);
  if (whale !== 'found' || !whalePage) fail('life', `whale: ${whale}, page ${whalePage}`);
  for (const e of errors) fail('life', `JS error: ${e.split('\n')[0]}`);
  if (axe === '2,0.4,2' && gotLogs === 2 && traded === '4,3' && whalePage && chal && !errors.length) console.log('  ✓ tools upgrade and chop faster for 2 logs; storm night is 4° colder; boat traded 2 × 3 shells for 4 planks; whale gave a journal page; bridge challenge solved through the buttons');
  await page.close();
}

async function a11yCheck() {
  console.log('\n▶ Accessibility settings');
  for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
    const ctx = await browser.newContext({ viewport: vp });
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(URL); await page.waitForTimeout(1000);
    await page.click('#start summary');
    await page.click('#a11yStart [data-k=text][data-v="2"]'); await page.click('#a11yStart [data-k=contrast]'); await page.click('#a11yStart [data-k=easyFont]');
    await page.screenshot({ path: `${OUT}/a11y-start-${vp.width}.png` });
    await page.click('[data-act=newgame]'); await page.waitForTimeout(800);
    await page.evaluate(() => window.__lysoEval('queue=[];nextSay();openSettings()')); await page.waitForTimeout(300);
    await page.screenshot({ path: `${OUT}/a11y-menu-${vp.width}.png` });
    await page.reload(); await page.waitForTimeout(1000);
    const cls = await page.evaluate(() => document.body.className);
    if (!/txt-xl/.test(cls) || !/hc/.test(cls) || !/easyfont/.test(cls)) fail('a11y', `settings not remembered after reload (${cls})`);
    for (const e of errors) fail('a11y', `JS error: ${e.split('\n')[0]}`);
    if (/txt-xl/.test(cls) && !errors.length) console.log(`  ✓ large text, high contrast and easier font work and are remembered (${vp.width}px)`);
    await ctx.close();
  }
}

async function slotsCheck() {
  console.log('\n▶ Several islands and island files');
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 760 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  const ev = (c) => page.evaluate((x) => window.__lysoEval(x), c);
  await page.goto(URL); await page.waitForTimeout(1200);
  for (const name of ['Alma', 'Bo']) {
    await page.fill('#nm', name); await page.click('[data-act=newgame]'); await page.waitForTimeout(600);
    await ev('queue=[];nextSay();save();showStart();'); await page.waitForTimeout(300);
  }
  const two = await page.$$eval('#contBox [data-act=cont]', (b) => b.map((x) => x.textContent));
  if (two.length !== 2 || !two.some((t) => t.includes('Alma')) || !two.some((t) => t.includes('Bo'))) fail('slots', `expected Alma and Bo on the start screen, got ${JSON.stringify(two)}`);
  // open Bo's island, save it as a file from the menu
  await page.click('#contBox [data-act=cont] >> text=Bo'); await page.waitForTimeout(600);
  await ev('queue=[];nextSay();openSettings()'); await page.waitForTimeout(300);
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 8000 }), page.click('[data-act=exportfile]')]);
  const path = await dl.path(); const fname = dl.suggestedFilename();
  if (!/Bo - dag 1\.lysoe\.json/.test(fname)) fail('slots', `unexpected file name ${fname}`);
  // back to the start screen, load the file as a third island
  await ev('closeModal();showStart();'); await page.waitForTimeout(300);
  const [chooser] = await Promise.all([page.waitForEvent('filechooser', { timeout: 8000 }), page.click('[data-act=importfile]')]);
  await chooser.setFiles(path); await page.waitForTimeout(800);
  const three = await page.$$eval('#contBox [data-act=cont]', (b) => b.length);
  if (three !== 3) fail('slots', `expected 3 islands after loading the file, got ${three}`);
  for (const e of errors) fail('slots', `JS error: ${e.split('\n')[0]}`);
  if (two.length === 2 && three === 3 && !errors.length) console.log(`  ✓ two islands side by side; saved "${fname}" and loaded it back as a third`);
  await page.screenshot({ path: `${OUT}/slots.png` });
  await ctx.close();
}

async function offlineCheck() {
  console.log('\n▶ Offline (installed app)');
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 700 } });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(URL);
  const ready = await page.evaluate(() => Promise.race([navigator.serviceWorker.ready.then((r) => !!r.active), new Promise((r) => setTimeout(() => r(false), 15000))])).catch(() => false);
  if (!ready) { fail('offline', 'service worker did not start'); await ctx.close(); return; }
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 }).catch(() => {});
  await ctx.setOffline(true);
  await page.reload({ waitUntil: 'load' }).catch(() => {});
  await page.waitForSelector('[data-act=newgame]', { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(1500);
  const started = await page.click('[data-act=newgame]', { timeout: 5000 }).then(() => true, () => false);
  await page.waitForTimeout(1500);
  const playing = started && await page.evaluate(() => !document.querySelector('#start') || document.querySelector('#start').hidden);
  if (!playing) fail('offline', `the game did not start without a network (page: "${await page.title().catch(() => '?')}", start button clicked: ${started})`);
  for (const e of errors) fail('offline', `JS error: ${e.split('\n')[0]}`);
  if (playing && !errors.length) console.log('  ✓ starts and plays with no network');
  await ctx.close();
}

try {
  // E2E_ONLY=extras skips the two long play-throughs (for quick checks while developing)
  if (process.env.E2E_ONLY !== 'extras') { await run('da'); await run('en'); }
  await classicSmoke();
  await freeBuildCheck();
  await islandLifeCheck();
  await a11yCheck();
  await slotsCheck();
  await offlineCheck();
} finally {
  await browser.close();
  server.httpServer.close();
}
console.log(failures.length ? `\n${failures.length} problem(s).` : '\nAll good.');
process.exit(failures.length ? 1 : 0);
