#!/usr/bin/env node
/**
 * Finds Danish texts in the game that have no English translation.
 *
 * v1 looks translations up by the Danish sentence itself (src/legacy/en.js). If someone edits a
 * Danish sentence and forgets en.js, the English game silently shows Danish. This script catches it:
 * it extracts every Danish-looking string literal from the game code and checks it against en.js
 * (numbers are matched as #, exactly like tr() does).
 *
 *   npm run i18n            → report, exit 1 if anything is missing
 *   npm run i18n -- --list  → also print every missing string
 */
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const dir = new URL('../src/legacy/', import.meta.url);
const EN = {};
vm.runInNewContext(readFileSync(new URL('en.js', dir), 'utf8'), { EN, Object });
const NUM = /[−-]?\d+(?:[.,]\d+)?/g;
const has = (s) => EN[s] !== undefined || EN[s.replace(NUM, '#')] !== undefined;

// strings that are code, not text shown to players
const IGNORE = new Set(['Pip', 'Ingrid', 'Malik', 'Sora', 'OK', 'Lysø', 'Dansk', 'English', 'N', 'Ø', 'S', 'V', '?',
  'use strict', 'Escape', 'Trebuchet MS', 'Sa', 'Sb', '↑ N', '↓ S', 'page lock', 'panel chip', 'link sun', 'transform .3s', 'Missing English:']);
const looksLikeText = (s) =>
  /[a-zæøå]/i.test(s) && !/^M[-\d]|^[a-z-]+:\S/.test(s) && !/[<>{}=;]|^\s|\s$|^[a-z]+$|^#|px|rgba|\.js$|^data-|^[a-z]+[A-Z]/.test(s) && !IGNORE.has(s) &&
  (/\s/.test(s) || /^[A-ZÆØÅ][a-zæøå]+[.!?]?$/.test(s) || /[æøå]/i.test(s));

const files = readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'en.js');
const missing = new Map();
let checked = 0;
for (const f of files) {
  const src = readFileSync(new URL(f, dir), 'utf8');
  // '...' and "..." literals (templates with ${} are assembled from translated pieces at runtime)
  for (const m of src.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"/g)) {
    const s = (m[1] ?? m[2]).replace(/\\'/g, "'").replace(/\\"/g, '"');
    if (!looksLikeText(s)) continue;
    checked++;
    if (!has(s) && !has(s.trim())) {
      const line = src.slice(0, m.index).split('\n').length;
      if (!missing.has(s)) missing.set(s, `${f}:${line}`);
    }
  }
}
const list = process.argv.includes('--list');
console.log(`i18n: checked ${checked} Danish texts in ${files.length} files – ${missing.size} without English.`);
if (missing.size && (list || missing.size <= 40)) for (const [s, at] of missing) console.log(`  ${at}  ${s}`);
process.exit(missing.size ? 1 : 0);
