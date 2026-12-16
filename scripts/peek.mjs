// dev helper: node scripts/peek.mjs '<eval>' out.png [waitMs] [nobuild]  – evaluates in a fresh debug game and screenshots
import { build, preview } from 'vite';
import { chromium } from 'playwright';
const [code, out = 'e2e-shots/peek.png', wait = '1200', nob] = process.argv.slice(2);
process.env.LYSOE_DEBUG = '1';
if (!nob) await build({ logLevel: 'warn', build: { outDir: 'dist-e2e', emptyOutDir: true } });
const server = await preview({ preview: { port: 4175, strictPort: true }, build: { outDir: 'dist-e2e' }, logLevel: 'warn' });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1100, height: 750 } });
page.on('pageerror', (e) => console.log('ERR', String(e)));
await page.goto('http://localhost:4175/'); await page.waitForTimeout(1000);
await page.click('[data-act=newgame]'); await page.waitForTimeout(600);
for (const step of code.split('|||')) { const r = await page.evaluate((x) => window.__lysoEval(x), step); if (r !== undefined) console.log('→', r); await page.waitForTimeout(+wait); }
await page.screenshot({ path: out });
await browser.close(); server.httpServer.close(); process.exit(0);
