#!/usr/bin/env node
/**
 * Publishes the game to https://steffenhaaning88-rgb.github.io/Lysoe/ from this computer.
 * (The GitHub Actions workflow does the same automatically on every push to the v2 branch.)
 */
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const sh = (c, o = {}) => execSync(c, { stdio: 'inherit', ...o });
const sha = execSync('git rev-parse --short HEAD').toString().trim();
sh('npm run build');
const wt = '../lysoe-main-deploy';
if (existsSync(wt)) sh(`git worktree remove --force ${wt}`);
sh('git fetch --depth=1 origin main');
sh(`git worktree add --detach ${wt} origin/main`);
sh(`node scripts/publish-into.mjs ${wt}`);
sh('git add -A', { cwd: wt });
try { sh(`git commit -m "Lysø from ${sha}"`, { cwd: wt }); } catch { console.log('Nothing changed.'); }
sh('git -c push.negotiate=true push origin HEAD:main', { cwd: wt });
sh(`git worktree remove --force ${wt}`);
console.log('Published to https://steffenhaaning88-rgb.github.io/Lysoe/');
