#!/usr/bin/env node
/**
 * Publishes the v2 build to https://steffenhaaning88-rgb.github.io/Lysoe/v2/
 *
 * GitHub Pages serves the `main` branch, where v1 lives. This builds v2 and copies it into
 * the `v2/` folder of `main` – v1 itself is never touched. The GitHub Actions workflow
 * (.github/workflows/v2.yml) does the same automatically on every push to the v2 branch.
 */
import { execSync } from 'node:child_process';
import { cpSync, rmSync, existsSync } from 'node:fs';

const sh = (c, o = {}) => execSync(c, { stdio: 'inherit', ...o });
const out = (c) => execSync(c).toString().trim();
const sha = out('git rev-parse --short HEAD');
sh('npm run build');
const wt = '../lysoe-main-deploy';
if (existsSync(wt)) sh(`git worktree remove --force ${wt}`);
sh('git fetch --depth=1 origin main');
sh(`git worktree add --detach ${wt} origin/main`);
rmSync(`${wt}/v2`, { recursive: true, force: true });
cpSync('dist', `${wt}/v2`, { recursive: true });
sh('git add v2', { cwd: wt });
try { sh(`git commit -m "v2 preview from ${sha}"`, { cwd: wt }); } catch { console.log('Nothing changed.'); }
sh('git -c push.negotiate=true push origin HEAD:main', { cwd: wt });
sh(`git worktree remove --force ${wt}`);
console.log('Published to https://steffenhaaning88-rgb.github.io/Lysoe/v2/');
