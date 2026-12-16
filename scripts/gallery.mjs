#!/usr/bin/env node
/**
 * Takes screenshots of every area with everything built, plus the character poses,
 * for reviewing the art. Uses the debug build from `npm run e2e` (dist-e2e).
 *   node scripts/gallery.mjs [classic]
 */
import { preview } from 'vite';
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const style = process.argv[2] === 'classic' ? '?style=classic' : '';
const OUT = 'gallery'; mkdirSync(OUT, { recursive: true });
const server = await preview({ preview: { port: 4175, strictPort: true }, build: { outDir: 'dist-e2e' }, logLevel: 'warn' });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1100, height: 700 }, deviceScaleFactor: 1.5 });
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
const ev = (c) => page.evaluate((x) => window.__lysoEval(x), c);
const wait = (ms) => page.waitForTimeout(ms);
const shot = async (name, js, ms = 900) => { if (js) await ev(js); await wait(ms); await page.screenshot({ path: `${OUT}/${name}.png` }); console.log('  ' + name); };

await page.goto('http://localhost:4175/' + style); await wait(1500);
await page.click('[data-act=newgame]'); await wait(600);
await ev('queue=[];nextSay();S.inv.stamme=99;S.inv.braedt=99;S.inv.sten=99;S.inv.skal=99;S.inv.baer=99;showHud(false)');
// play every mission, building what each chapter needs (same as the e2e test)
const BUILD_FOR = { hutplan: ['hut'], fold: ['fold'], garden: ['greenhouse'], power: ['solar', 'solar', 'wind', 'battery'] };
for (let g = 0; g < 40; g++) {
  const id = await ev('MIS[S.mission]&&MIS[S.mission].id'); if (!id) break;
  await ev(`if(modal)closeModal();checkMission();(()=>{const n=NPCS.find(n=>n.id===MIS[S.mission].who);if(n){S.px=n.x+1;S.py=n.y;}})()`);
  for (const type of BUILD_FOR[id] || []) {
    if (type === 'greenhouse') await ev('S.px=SPRING.x+.5;S.py=SPRING.y+3.5');
    await ev(`(()=>{const B=BUILDS['${type}'];if(!B||!B.avail())return;const sizes=B.size?[[4,4],[4,5],[5,5],[5,6],[6,6],[3,4],[3,5]]:[[B.w||1,B.h||1]];
      for(let r=1;r<16;r++)for(let a=0;a<24;a++){const x=Math.round(S.px+Math.cos(a/24*6.283)*r),y=Math.round(S.py+Math.sin(a/24*6.283)*r);
      for(const [w,h] of sizes){const rect={x,y,w,h};if(B.info(rect,rectInfo(rect,B.snow)).can){build={type:'${type}',rect,drag:null};placeBuild();return;}}}})()`);
  }
  await ev('if(modal)closeModal();MIS[S.mission].done=()=>true;checkMission();'); await wait(1100); await ev('if(modal)closeModal();');
}
await ev(`queue=[];nextSay();const h=E('hut');if(h){h.got=h.need;h.built=true;}const p=E('phut');if(p)p.built=true;const g=E('greenhouse');if(g)g.grown=true;
  S.fyrLit=true;S.raft=true;S.balloonUp=true;if(!E('fire'))addEnt({k:'fire',x:CAMP.x+2,y:CAMP.y+3});rebuildGrid();showHud(false);`);
const at = (k) => `(()=>{const e=E('${k}');if(e){S.px=e.x+(e.w||1)/2;S.py=e.y+(e.h||1)/2+1;}})()`;
await shot('01-camp', at('hut') + ';S.dayT=120');
await shot('02-camp-dusk', 'S.dayT=262');
await shot('03-bridge', 'S.dayT=120;' + at('bridge'));
await shot('04-forest', at('greenhouse'));
await shot('05-lava', at('battery'));
await shot('06-lighthouse', at('fyr') + ';S.dayT=270');
await shot('07-glacier', 'S.dayT=120;' + at('phut'));
await shot('08-sea', at('dock'));
await shot('09-balloon', at('balloon'));
// poses, close up next to the camp
await ev(`S.dayT=120;S.px=CAMP.x+.5;S.py=CAMP.y+.5;S.face=1;showHud(false)`);
const crop = { x: 450, y: 230, width: 200, height: 180 };
for (const [name, js] of [['pose-idle', 'acting=null;cheerUntil=0;S.varme=90'], ['pose-chop', "acting={t:.25,d:.8,kind:'chop',o:S.objs[0]}"], ['pose-chop2', "acting={t:.7,d:.8,kind:'chop',o:S.objs[0]}"],
  ['pose-pick', "acting={t:.3,d:.5,kind:'pick',o:S.objs[0]}"], ['pose-cheer', 'acting=null;cheerUntil=tNow+60'], ['pose-shiver', 'cheerUntil=0;S.varme=10']]) {
  await ev(js + ';if(acting)acting.d=1e9'); await wait(300); await page.screenshot({ path: `${OUT}/${name}.png`, clip: crop }); console.log('  ' + name);
}
await ev('acting=null;S.varme=90'); 
await shot('10-journal', 'openBook()', 600);
await shot('11-menu', 'closeModal();openSettings()', 600);
await shot('12-bridge-puzzle', 'closeModal();openBridge()', 600);
console.log(errors.length ? errors : 'no errors');
await browser.close(); server.httpServer.close();
