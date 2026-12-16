#!/usr/bin/env node
/**
 * Copies the built game (dist/) into a checkout of the `main` branch, which GitHub Pages serves.
 *   root      → the current game (this build)
 *   v1/       → the original game, never touched here
 *   v2/       → redirect for the old preview address
 * Usage: node scripts/publish-into.mjs <path-to-main-checkout>
 */
import { cpSync, rmSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dest = process.argv[2];
if (!dest || !existsSync(join(dest, 'v1', 'index.html'))) throw new Error(`${dest} does not look like the main branch (no v1/index.html)`);
for (const old of ['index.html', 'assets', 'v2']) rmSync(join(dest, old), { recursive: true, force: true });
cpSync('dist', dest, { recursive: true });
cpSync('README.md', join(dest, 'README.md'));
mkdirSync(join(dest, 'v2'), { recursive: true });
writeFileSync(join(dest, 'v2', 'index.html'),
  '<!DOCTYPE html><meta charset="utf-8"><title>Lysø</title><meta http-equiv="refresh" content="0; url=../"><link rel="canonical" href="../"><a href="../">Lysø er flyttet – klik her</a>\n');
console.log(`Published into ${dest}`);
